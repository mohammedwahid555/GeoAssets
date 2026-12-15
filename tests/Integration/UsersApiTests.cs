using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Domain.Entities;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.Integration;

/// <summary>A logged-in test client that attaches the CSRF token automatically.</summary>
public sealed class Session(HttpClient http, string csrf, User user)
{
    public HttpClient Http => http; public User User => user;
    public static async Task<Session> LoginAsync(ApiFactory f, User u, string password = Seed.Password)
    {
        var c = f.CreateClient();
        var r = await c.PostAsJsonAsync("/auth/login", new { username = u.Username, password });
        Assert.Equal(HttpStatusCode.NoContent, r.StatusCode);
        var csrf = JsonDocument.Parse(await c.GetStringAsync("/me")).RootElement.GetProperty("csrfToken").GetString()!;
        return new Session(c, csrf, u);
    }
    public Task<HttpResponseMessage> Send(HttpMethod m, string url, object? body = null)
    {
        var req = new HttpRequestMessage(m, url); req.Headers.Add("X-CSRF-Token", csrf);
        if (body is not null) req.Content = JsonContent.Create(body);
        return http.SendAsync(req);
    }
    public Task<HttpResponseMessage> Get(string url) => http.GetAsync(url);
}

public static class J
{
    public static async Task<JsonElement> Body(HttpResponseMessage r) => JsonDocument.Parse(await r.Content.ReadAsStringAsync()).RootElement.Clone();
    public static async Task<string> Code(HttpResponseMessage r) => (await Body(r)).GetProperty("code").GetString()!;
}

/// <summary>T-01-4: AC-USR-01…08, 10…12 against the real API and database. (The concurrency race, AC-USR-09, has its own class and database.)</summary>
[Trait("Category", "Db")]
public class UsersApiTests(DbFixture fx) : IClassFixture<DbFixture>, IDisposable
{
    private readonly ApiFactory _f = new(fx.ConnectionString);
    public void Dispose() => _f.Dispose();
    private static string Name(string p = "usr") => p + Guid.NewGuid().ToString("N")[..8];
    private static object NewUser(string username, string role = Roles.Viewer, string password = "a-long-enough-password-1") => new { username, displayName = "Display " + username, password, role };
    private async Task<Session> Admin() => await Session.LoginAsync(_f, await Seed.UserAsync(fx, role: Roles.Admin));

    [Fact] // AC-USR-01 and the hash is never exposed
    public async Task Admin_creates_a_user_who_can_log_in_and_no_hash_is_ever_returned()
    {
        var a = await Admin(); var name = Name();
        var r = await a.Send(HttpMethod.Post, "/users", NewUser(name, Roles.Viewer));
        Assert.Equal(HttpStatusCode.Created, r.StatusCode);
        var created = await J.Body(r); Assert.Equal("viewer", created.GetProperty("role").GetString()); Assert.True(created.GetProperty("active").GetBoolean());
        var list = await (await a.Get("/users")).Content.ReadAsStringAsync();
        Assert.DoesNotContain("hash", list, StringComparison.OrdinalIgnoreCase); Assert.DoesNotContain("argon2", list);
        Assert.Contains(name, list);
        var v = await Session.LoginAsync(_f, new User { Username = name.ToUpperInvariant() }, "a-long-enough-password-1");   // any letter case of the username
        Assert.Equal("viewer", JsonDocument.Parse(await (await v.Get("/me")).Content.ReadAsStringAsync()).RootElement.GetProperty("role").GetString());
    }

    [Theory] // AC-USR-02: given "Ali", creating "ALI" or "ali" is a duplicate
    [InlineData("upper")] [InlineData("lower")]
    public async Task Usernames_are_unique_ignoring_case(string variant)
    {
        var a = await Admin(); var suffix = Guid.NewGuid().ToString("N")[..8]; var first = "Ali" + suffix;
        Assert.Equal(HttpStatusCode.Created, (await a.Send(HttpMethod.Post, "/users", NewUser(first))).StatusCode);
        var dup = await a.Send(HttpMethod.Post, "/users", NewUser(variant == "upper" ? first.ToUpperInvariant() : first.ToLowerInvariant()));
        Assert.Equal(HttpStatusCode.Conflict, dup.StatusCode); Assert.Equal("username_taken", await J.Code(dup));
    }

    [Fact] // AC-USR-03
    public async Task A_viewer_cannot_use_any_user_management_operation()
    {
        var viewer = await Session.LoginAsync(_f, await Seed.UserAsync(fx, role: Roles.Viewer)); var target = await Seed.UserAsync(fx);
        foreach (var (m, url, body) in new (HttpMethod, string, object?)[]
        {
            (HttpMethod.Get, "/users", null), (HttpMethod.Post, "/users", NewUser(Name())),
            (HttpMethod.Patch, $"/users/{target.Id}", new { displayName = "x", version = 1 }), (HttpMethod.Post, $"/users/{target.Id}/password", new { password = "a-long-enough-password-2" }),
        })
        {
            var r = await viewer.Send(m, url, body);
            Assert.True(r.StatusCode == HttpStatusCode.Forbidden, $"{m} {url} returned {(int)r.StatusCode}");
        }
        await using var db = fx.NewContext(); Assert.Equal(1, (await db.Users.AsNoTracking().FirstAsync(u => u.Id == target.Id)).Version);   // nothing changed
    }

    [Fact] // AC-USR-04
    public async Task A_role_change_applies_on_the_next_request_of_the_affected_session()
    {
        var a = await Admin(); var viewer = await Seed.UserAsync(fx, role: Roles.Viewer); var vs = await Session.LoginAsync(_f, viewer);
        Assert.Equal(HttpStatusCode.Forbidden, (await vs.Get("/users")).StatusCode);
        var r = await a.Send(HttpMethod.Patch, $"/users/{viewer.Id}", new { role = "admin", version = 1 }); Assert.Equal(HttpStatusCode.OK, r.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await vs.Get("/users")).StatusCode);
    }

    [Fact] // AC-USR-05 and AC-USR-06
    public async Task Deactivation_blocks_the_next_request_keeps_the_record_and_reactivation_restores_login()
    {
        var a = await Admin(); var u = await Seed.UserAsync(fx, role: Roles.Viewer); var us = await Session.LoginAsync(_f, u);
        Assert.Equal(HttpStatusCode.OK, (await us.Get("/me")).StatusCode);
        var off = await a.Send(HttpMethod.Patch, $"/users/{u.Id}", new { active = false, version = 1 }); Assert.Equal(HttpStatusCode.OK, off.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await us.Get("/me")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await _f.CreateClient().PostAsJsonAsync("/auth/login", new { username = u.Username, password = Seed.Password })).StatusCode);
        var row = (await J.Body(await a.Get("/users"))).EnumerateArray().Single(x => x.GetProperty("id").GetInt64() == u.Id); Assert.False(row.GetProperty("active").GetBoolean());   // record remains
        await using (var db = fx.NewContext()) Assert.Equal(0, await db.Sessions.CountAsync(s => s.UserId == u.Id));
        var on = await a.Send(HttpMethod.Patch, $"/users/{u.Id}", new { active = true, version = 2 }); Assert.Equal(HttpStatusCode.OK, on.StatusCode);
        await Session.LoginAsync(_f, u);
    }

    [Fact] // AC-USR-07 and AC-USR-12: no delete, no self-service password or recovery surface
    public async Task No_delete_and_no_self_service_password_routes_exist()
    {
        var eps = _f.Services.GetRequiredService<EndpointDataSource>().Endpoints.OfType<RouteEndpoint>().ToList();
        Assert.DoesNotContain(eps, e => e.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods.Contains("DELETE") == true && e.RoutePattern.RawText!.StartsWith("/users"));
        Assert.DoesNotContain(eps, e => e.RoutePattern.RawText!.Contains("recover", StringComparison.OrdinalIgnoreCase) || e.RoutePattern.RawText.Contains("forgot", StringComparison.OrdinalIgnoreCase));
        Assert.DoesNotContain(eps, e => e.RoutePattern.RawText!.Contains("password") && !e.RoutePattern.RawText.StartsWith("/users/{id:long}"));   // the only password route is the Admin reset
        var a = await Admin(); var u = await Seed.UserAsync(fx);
        Assert.True((await a.Send(HttpMethod.Delete, $"/users/{u.Id}")).StatusCode is HttpStatusCode.MethodNotAllowed or HttpStatusCode.NotFound);
        foreach (var path in new[] { "/me/password", "/auth/password", "/auth/forgot", "/auth/recover" }) Assert.False((await a.Send(HttpMethod.Post, path, new { })).IsSuccessStatusCode);
    }

    [Fact] // AC-USR-08
    public async Task Reset_makes_only_the_new_password_work_and_ends_old_sessions()
    {
        var a = await Admin(); var u = await Seed.UserAsync(fx, role: Roles.Viewer); var old = await Session.LoginAsync(_f, u);
        var r = await a.Send(HttpMethod.Post, $"/users/{u.Id}/password", new { password = "brand-new-password-99" }); Assert.Equal(HttpStatusCode.NoContent, r.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await old.Get("/me")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await _f.CreateClient().PostAsJsonAsync("/auth/login", new { username = u.Username, password = Seed.Password })).StatusCode);
        await Session.LoginAsync(_f, u, "brand-new-password-99");
    }

    [Fact]
    public async Task Weak_passwords_are_rejected_on_create_and_on_reset()
    {
        var a = await Admin(); var u = await Seed.UserAsync(fx);
        var c = await a.Send(HttpMethod.Post, "/users", NewUser(Name(), password: "short")); Assert.Equal(HttpStatusCode.BadRequest, c.StatusCode);
        var body = await J.Body(c); Assert.Equal("validation", body.GetProperty("code").GetString()); Assert.Equal("weak_password", body.GetProperty("fields").GetProperty("password").GetString());
        var r = await a.Send(HttpMethod.Post, $"/users/{u.Id}/password", new { password = u.Username.PadRight(15, 'x') }); Assert.Equal(HttpStatusCode.NoContent, r.StatusCode);   // different from the username: fine
        var same = await a.Send(HttpMethod.Post, $"/users/{u.Id}/password", new { password = "passwordpassword" }); Assert.Equal("weak_password", await J.Code(same));
    }

    [Fact] // AC-USR-10
    public async Task An_admin_cannot_deactivate_self_or_change_own_role_but_another_admin_can_act()
    {
        var me = await Seed.UserAsync(fx, role: Roles.Admin); var s = await Session.LoginAsync(_f, me); var other = await Session.LoginAsync(_f, await Seed.UserAsync(fx, role: Roles.Admin));
        var d = await s.Send(HttpMethod.Patch, $"/users/{me.Id}", new { active = false, version = 1 }); Assert.Equal(HttpStatusCode.Forbidden, d.StatusCode); Assert.Equal("self_change", await J.Code(d));
        var ro = await s.Send(HttpMethod.Patch, $"/users/{me.Id}", new { role = "viewer", version = 1 }); Assert.Equal("self_change", await J.Code(ro));
        Assert.Equal(HttpStatusCode.OK, (await s.Send(HttpMethod.Patch, $"/users/{me.Id}", new { displayName = "Renamed self", version = 1 })).StatusCode);   // other self-edits are fine
        Assert.Equal(HttpStatusCode.OK, (await other.Send(HttpMethod.Patch, $"/users/{me.Id}", new { active = false, version = 2 })).StatusCode);
    }

    [Fact] // AC-USR-11
    public async Task A_second_admin_can_be_created() { var a = await Admin(); Assert.Equal(HttpStatusCode.Created, (await a.Send(HttpMethod.Post, "/users", NewUser(Name(), Roles.Admin))).StatusCode); }

    [Fact]
    public async Task A_stale_version_returns_409_with_the_latest_data_and_changes_nothing()
    {
        var a = await Admin(); var u = await Seed.UserAsync(fx, role: Roles.Viewer);
        Assert.Equal(HttpStatusCode.OK, (await a.Send(HttpMethod.Patch, $"/users/{u.Id}", new { displayName = "First edit", version = 1 })).StatusCode);
        var stale = await a.Send(HttpMethod.Patch, $"/users/{u.Id}", new { displayName = "Stale edit", version = 1 });
        Assert.Equal(HttpStatusCode.Conflict, stale.StatusCode);
        var b = await J.Body(stale); Assert.Equal("version_conflict", b.GetProperty("code").GetString());
        Assert.Equal("First edit", b.GetProperty("latest").GetProperty("displayName").GetString()); Assert.Equal(2, b.GetProperty("latest").GetProperty("version").GetInt32());
        var missingVersion = await a.Send(HttpMethod.Patch, $"/users/{u.Id}", new { displayName = "x" }); Assert.Equal("validation", await J.Code(missingVersion));
        Assert.Equal(HttpStatusCode.NotFound, (await a.Send(HttpMethod.Patch, "/users/999999999", new { displayName = "x", version = 1 })).StatusCode);
    }

    [Fact]
    public async Task User_management_events_are_logged_without_secrets()
    {
        var a = await Admin(); var name = Name(); var u = await J.Body(await a.Send(HttpMethod.Post, "/users", NewUser(name, password: "log-secret-password-1")));
        var id = u.GetProperty("id").GetInt64();
        await a.Send(HttpMethod.Patch, $"/users/{id}", new { active = false, version = 1 }); await a.Send(HttpMethod.Post, $"/users/{id}/password", new { password = "another-log-secret-2" });
        await using var db = fx.NewContext(); var ev = await db.SecurityEvents.Where(e => e.TargetId == id.ToString()).Select(e => e.Action).ToListAsync();
        Assert.Contains("user_created", ev); Assert.Contains("user_deactivated", ev); Assert.Contains("password_reset", ev);
        var dump = string.Join('\n', (await db.SecurityEvents.ToListAsync()).Select(e => $"{e.Action}|{e.Outcome}|{e.TargetType}|{e.TargetId}|{e.RequestId}"));
        Assert.DoesNotContain("log-secret", dump);
    }
}

/// <summary>AC-USR-09 with its own database so that "exactly two active Admins" is true. Done condition of T-01-4: stable over 100 repetitions.</summary>
[Trait("Category", "Db")]
public class LastAdminRaceTests(DbFixture fx) : IClassFixture<DbFixture>, IDisposable
{
    private readonly ApiFactory _f = new(fx.ConnectionString);
    public void Dispose() => _f.Dispose();

    [Fact]
    public async Task Two_admins_deactivating_each_other_at_the_same_moment_leave_exactly_one_active_admin_100_times()
    {
        var a = await Seed.UserAsync(fx, role: Roles.Admin); var b = await Seed.UserAsync(fx, role: Roles.Admin);
        for (var i = 0; i < 100; i++)
        {
            await using (var db = fx.NewContext())
            {
                await db.Users.Where(u => u.Id == a.Id || u.Id == b.Id).ExecuteUpdateAsync(s => s.SetProperty(u => u.Active, true).SetProperty(u => u.Role, Roles.Admin).SetProperty(u => u.Version, 1));
                Assert.Equal(2, await db.Users.CountAsync(u => u.Active && u.Role == Roles.Admin));
            }
            var sa = await Session.LoginAsync(_f, a); var sb = await Session.LoginAsync(_f, b);
            var gate = new TaskCompletionSource();
            Task<HttpResponseMessage> Fire(Session s, long target) => Task.Run(async () => { await gate.Task; return await s.Send(HttpMethod.Patch, $"/users/{target}", new { active = false, version = 1 }); });
            var t1 = Fire(sa, b.Id); var t2 = Fire(sb, a.Id); gate.SetResult();
            var codes = (await Task.WhenAll(t1, t2)).Select(r => r.StatusCode).ToList();
            Assert.True(codes.Count(c => c == HttpStatusCode.OK) == 1, $"iteration {i}: {string.Join(",", codes)}");      // at most one succeeds — and one must
            Assert.True(codes.Single(c => c != HttpStatusCode.OK) is HttpStatusCode.Conflict or HttpStatusCode.Unauthorized, $"iteration {i}: {string.Join(",", codes)}");
            await using var chk = fx.NewContext(); Assert.Equal(1, await chk.Users.CountAsync(u => u.Active && u.Role == Roles.Admin));
        }
    }
}
