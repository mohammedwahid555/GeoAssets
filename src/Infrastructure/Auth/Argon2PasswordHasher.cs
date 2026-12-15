using System.Security.Cryptography;
using System.Text;
using GeoAssets.Application.Auth;
using Konscious.Security.Cryptography;

namespace GeoAssets.Infrastructure.Auth;

public sealed record Argon2Options(int MemoryKiB = 19456, int Iterations = 2, int Parallelism = 1);   // OWASP-recommended minimum profile for Argon2id

/// <summary>argon2id with a versioned, self-describing hash string ($argon2id$v=19$m=..,t=..,p=..$salt$hash) so parameters can be raised later (NeedsRehash).</summary>
public sealed class Argon2PasswordHasher(Argon2Options options) : IPasswordHasher
{
    private const int SaltBytes = 16, HashBytes = 32;
    private string? _dummy;
    public string DummyHash => _dummy ??= Hash("dummy-password-for-timing-equalisation");

    public string Hash(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(SaltBytes);
        var hash = Compute(password, salt, options.MemoryKiB, options.Iterations, options.Parallelism);
        return $"$argon2id$v=19$m={options.MemoryKiB},t={options.Iterations},p={options.Parallelism}${B64(salt)}${B64(hash)}";
    }

    public bool Verify(string password, string stored)
    {
        if (!TryParse(stored, out var m, out var t, out var p, out var salt, out var expected)) return false;
        var actual = Compute(password, salt, m, t, p);
        return CryptographicOperations.FixedTimeEquals(actual, expected);
    }

    public bool NeedsRehash(string stored)
        => !TryParse(stored, out var m, out var t, out var p, out _, out _) || m < options.MemoryKiB || t < options.Iterations || p != options.Parallelism;

    private static byte[] Compute(string password, byte[] salt, int m, int t, int p)
    {
        using var a = new Argon2id(Encoding.UTF8.GetBytes(password)) { Salt = salt, MemorySize = m, Iterations = t, DegreeOfParallelism = p };
        return a.GetBytes(HashBytes);
    }

    private static bool TryParse(string s, out int m, out int t, out int p, out byte[] salt, out byte[] hash)
    {
        m = t = p = 0; salt = hash = [];
        var parts = s.Split('$');   // "", argon2id, v=19, m=..,t=..,p=.., salt, hash
        if (parts.Length != 6 || parts[1] != "argon2id" || parts[2] != "v=19") return false;
        try
        {
            foreach (var kv in parts[3].Split(','))
            {
                var x = kv.Split('='); var v = int.Parse(x[1]);
                if (x[0] == "m") m = v; else if (x[0] == "t") t = v; else if (x[0] == "p") p = v;
            }
            salt = FromB64(parts[4]); hash = FromB64(parts[5]);
        }
        catch (FormatException) { return false; }
        return m > 0 && t > 0 && p > 0;
    }

    private static string B64(byte[] b) => Convert.ToBase64String(b).TrimEnd('=');
    private static byte[] FromB64(string s) => Convert.FromBase64String(s.PadRight(s.Length + (4 - s.Length % 4) % 4, '='));
}
