using System.Security.Cryptography;
using GeoAssets.Application.Auth;
using GeoAssets.Infrastructure.Auth;
using GeoAssets.Infrastructure.Persistence;

namespace GeoAssets.Cli;

public static class Commands
{
    public const string PasswordEnv = "GEOASSETS_BOOTSTRAP_PASSWORD";

    /// <summary>bootstrap-admin --username &lt;u&gt; [--display-name &lt;n&gt;] [--generate | --password-stdin]
    /// Password source, in order: --generate (printed ONCE to this terminal), --password-stdin, one-time env GEOASSETS_BOOTSTRAP_PASSWORD, interactive prompt.
    /// The password is never written to logs, files or the command line, and is not echoed.</summary>
    public static async Task<int> BootstrapAdminAsync(string[] args, TextReader stdin, TextWriter stdout, TextWriter stderr, Func<string, string?> env, GeoAssetsDbContext db, CancellationToken ct = default)
    {
        string? Opt(string name) { var i = Array.IndexOf(args, name); return i >= 0 && i + 1 < args.Length ? args[i + 1] : null; }
        var username = Opt("--username");
        if (string.IsNullOrWhiteSpace(username)) { stderr.WriteLine("Usage: bootstrap-admin --username <name> [--display-name <name>] [--generate | --password-stdin]"); return 2; }

        string password; var generated = false;
        if (args.Contains("--generate")) { password = GeneratePassword(); generated = true; }
        else if (args.Contains("--password-stdin")) password = stdin.ReadLine() ?? "";
        else if (env(PasswordEnv) is { Length: > 0 } fromEnv) password = fromEnv;
        else { stdout.Write("Password (input is not echoed): "); password = ReadSecret(stdin); stdout.WriteLine(); }

        var service = new BootstrapAdminService(new Argon2PasswordHasher(new Argon2Options()), new EfFirstAdminStore(db), new EfSecurityLog(db, new SystemClock()));
        var outcome = await service.RunAsync(username, Opt("--display-name"), password, ct);
        switch (outcome)
        {
            case BootstrapOutcome.Created:
                stdout.WriteLine($"Admin '{username.Trim()}' created.");
                if (generated) stdout.WriteLine($"Generated password (shown once, store it safely now): {password}");
                if (env(PasswordEnv) is { Length: > 0 }) stdout.WriteLine($"Remove {PasswordEnv} from the environment now.");
                return 0;
            case BootstrapOutcome.AdminAlreadyExists: stderr.WriteLine("Refused: an Admin already exists. Use the application to manage users."); return 1;
            case BootstrapOutcome.UsernameTaken: stderr.WriteLine("Refused: that username is already taken."); return 1;
            case BootstrapOutcome.InvalidUsername: stderr.WriteLine("Refused: invalid username."); return 1;
            default: stderr.WriteLine("Refused: password does not meet the policy (15 to 128 characters, not the username, not a common password)."); return 1;
        }
    }

    public static string GeneratePassword()
    {
        const string alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";   // no look-alike characters
        return new string(Enumerable.Range(0, 24).Select(_ => alphabet[RandomNumberGenerator.GetInt32(alphabet.Length)]).ToArray());
    }

    private static string ReadSecret(TextReader stdin)
    {
        if (stdin != Console.In || Console.IsInputRedirected) return stdin.ReadLine() ?? "";
        var sb = new System.Text.StringBuilder();
        while (Console.ReadKey(intercept: true) is var k && k.Key != ConsoleKey.Enter)
            if (k.Key == ConsoleKey.Backspace) { if (sb.Length > 0) sb.Length--; } else if (!char.IsControl(k.KeyChar)) sb.Append(k.KeyChar);
        return sb.ToString();
    }
}
