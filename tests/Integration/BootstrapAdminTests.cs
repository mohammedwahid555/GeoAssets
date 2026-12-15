using System.Net;
using System.Net.Http.Json;
using GeoAssets.Cli;
using GeoAssets.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Integration;

/// <summary>T-00-5 Tests: first run ok, second refused, concurrent double-run, password absent from output and logs.</summary>
[Trait("Category", "Db")]
public class BootstrapAdminTests(DbFixture fx) : IClassFixture<DbFixture>, IAsyncLifetime
{
    private const string Pw = "first-admin-password-1";
    private sealed record Run(int Exit, string Out, string Err);

    public async Task InitializeAsync() { await using var db = fx.NewContext(); await db.Users.ExecuteDeleteAsync(); await db.SecurityEvents.ExecuteDeleteAsync(); }
    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<Run> Exec(string[] args, string? stdin = null, string? envPassword = null)
    {
        await using var db = fx.NewContext(); var o = new StringWriter(); var e = new StringWriter();
        var code = await Commands.BootstrapAdminAsync(args, new StringReader(stdin ?? ""), o, e, k => k == Commands.PasswordEnv ? envPassword : null, db);
        return new Run(code, o.ToString(), e.ToString());
    }

    [Fact]
    public async Task First_run_creates_an_active_admin_who_can_log_in()
    {
        var r = await Exec(["--username", "Root.Admin", "--password-stdin"], stdin: Pw + "\n");
        Assert.Equal(0, r.Exit);
        await using var db = fx.NewContext();
        var u = await db.Users.SingleAsync();
        Assert.Equal(Roles.Admin, u.Role); Assert.True(u.Active); Assert.Equal("root.admin", u.UsernameKey); Assert.StartsWith("$argon2id$", u.PasswordHash);
        using var factory = new ApiFactory(fx.ConnectionString);
        Assert.Equal(HttpStatusCode.NoContent, (await factory.CreateClient().PostAsJsonAsync("/auth/login", new { username = "ROOT.ADMIN", password = Pw })).StatusCode);
    }

    [Fact]
    public async Task Second_run_is_refused_even_with_a_different_username()
    {
        Assert.Equal(0, (await Exec(["--username", "first", "--password-stdin"], Pw)).Exit);
        var again = await Exec(["--username", "second", "--password-stdin"], Pw);
        Assert.Equal(1, again.Exit); Assert.Contains("Admin already exists", again.Err);
        await using var db = fx.NewContext(); Assert.Equal(1, await db.Users.CountAsync());
    }

    [Fact]
    public async Task A_viewer_alone_does_not_block_the_first_admin()
    {
        await using (var db = fx.NewContext()) { db.Users.Add(new User { Username = "v", UsernameKey = "v", DisplayName = "v", PasswordHash = "h", Role = Roles.Viewer }); await db.SaveChangesAsync(); }
        Assert.Equal(0, (await Exec(["--username", "boss", "--password-stdin"], Pw)).Exit);
    }

    [Fact]
    public async Task Concurrent_runs_with_different_usernames_create_exactly_one_admin()
    {
        var runs = await Task.WhenAll(Enumerable.Range(0, 8).Select(i => Exec(["--username", "admin" + i, "--password-stdin"], Pw)));
        Assert.Equal(1, runs.Count(r => r.Exit == 0)); Assert.Equal(7, runs.Count(r => r.Exit == 1));
        await using var db = fx.NewContext(); Assert.Equal(1, await db.Users.CountAsync(u => u.Role == Roles.Admin));
    }

    [Fact]
    public async Task Concurrent_runs_with_the_same_username_create_exactly_one_admin()
    {
        var runs = await Task.WhenAll(Enumerable.Range(0, 6).Select(_ => Exec(["--username", "same", "--password-stdin"], Pw)));
        Assert.Equal(1, runs.Count(r => r.Exit == 0));
        await using var db = fx.NewContext(); Assert.Equal(1, await db.Users.CountAsync());
    }

    [Theory]
    [InlineData("short-pw-1")]                 // under 15
    [InlineData("passwordpassword")]           // common list
    [InlineData("the-username-itself-1")]      // equals the username (below)
    public async Task Weak_passwords_are_refused_and_nothing_is_created(string weak)
    {
        var r = await Exec(["--username", "the-username-itself-1", "--password-stdin"], weak);
        Assert.Equal(1, r.Exit); Assert.Contains("policy", r.Err);
        await using var db = fx.NewContext(); Assert.Equal(0, await db.Users.CountAsync());
    }

    [Fact]
    public async Task Generated_password_is_printed_once_and_works()
    {
        var r = await Exec(["--username", "gen", "--generate"]);
        Assert.Equal(0, r.Exit);
        var line = r.Out.Split('\n').Single(l => l.Contains("Generated password")); var pw = line[(line.IndexOf(": ", StringComparison.Ordinal) + 2)..].Trim();
        Assert.Equal(24, pw.Length); Assert.Equal(1, r.Out.Split(pw).Length - 1);   // exactly one occurrence
        using var factory = new ApiFactory(fx.ConnectionString);
        Assert.Equal(HttpStatusCode.NoContent, (await factory.CreateClient().PostAsJsonAsync("/auth/login", new { username = "gen", password = pw })).StatusCode);
    }

    [Fact]
    public async Task Supplied_password_is_never_echoed_nor_stored_in_the_security_log()
    {
        var viaStdin = await Exec(["--username", "quiet", "--password-stdin"], Pw);
        Assert.DoesNotContain(Pw, viaStdin.Out + viaStdin.Err);
        await using (var db = fx.NewContext()) { await db.Users.ExecuteDeleteAsync(); }
        var viaEnv = await Exec(["--username", "quiet2"], envPassword: Pw + "-env");
        Assert.Equal(0, viaEnv.Exit); Assert.DoesNotContain(Pw, viaEnv.Out + viaEnv.Err); Assert.Contains("Remove GEOASSETS_BOOTSTRAP_PASSWORD", viaEnv.Out);
        await using var db2 = fx.NewContext();
        var dump = string.Join('\n', (await db2.SecurityEvents.ToListAsync()).Select(e => $"{e.Action}|{e.Outcome}|{e.TargetType}|{e.TargetId}|{e.Ip}|{e.RequestId}"));
        Assert.DoesNotContain(Pw, dump); Assert.Contains("bootstrap_admin", dump);
    }

    [Fact]
    public async Task Missing_username_prints_usage()
    {
        var r = await Exec(["--password-stdin"], Pw); Assert.Equal(2, r.Exit); Assert.Contains("Usage", r.Err);
    }
}
