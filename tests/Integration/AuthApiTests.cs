using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using GeoAssets.Domain.Entities;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Integration;

/// <summary>T-01-1: AC-AUTH-01…09 against the real API and database, plus lockout, session expiry, rotation, CSRF and deactivation.</summary>
[Trait("Category", "Db")]
public class AuthApiTests(DbFixture fx) : IClassFixture<DbFixture>, IDisposable
{
    private readonly ApiFactory _factory = new(fx.ConnectionString);
    public void Dispose() => _factory.Dispose();

    private HttpClient NewClient() => _factory.CreateClient();   // cookie container on
    private static Task<HttpResponseMessage> Login(HttpClient c, string u, string p) => c.PostAsJsonAsync("/auth/login", new { username = u, password = p });
    private static async Task<JsonElement> Json(HttpResponseMessage r) => JsonDocument.Parse(await r.Content.ReadAsStringAsync()).RootElement.Clone();
    private static string Code(JsonElement j) => j.GetProperty("code").GetString()!;
    private static async Task<(HttpStatusCode, string)> Shape(HttpResponseMessage r) { var j = await Json(r); return (r.StatusCode, Code(j)); }
    private static async Task<string> CsrfOf(HttpClient c) => (await Json(await c.GetAsync("/me"))).GetProperty("csrfToken").GetString()!;
    private static HttpRequestMessage PostWithCsrf(string url, string csrf) { var m = new HttpRequestMessage(HttpMethod.Post, url); m.Headers.Add("X-CSRF-Token", csrf); return m; }

    [Fact] // AC-AUTH-01
    public async Task Correct_login_grants_access_with_role_and_a_hardened_cookie()
    {
        var u = await Seed.UserAsync(fx, role: Roles.Viewer); var c = NewClient();
        var r = await Login(c, u.Username, Seed.Password);
        Assert.Equal(HttpStatusCode.NoContent, r.StatusCode);
        var cookie = r.Headers.GetValues("Set-Cookie").Single(x => x.StartsWith("ga_session="));
        Assert.Contains("httponly", cookie, StringComparison.OrdinalIgnoreCase); Assert.Contains("samesite=lax", cookie, StringComparison.OrdinalIgnoreCase);
        var me = await Json(await c.GetAsync("/me"));
        Assert.Equal("viewer", me.GetProperty("role").GetString()); Assert.Equal(u.Username, me.GetProperty("username").GetString());
        Assert.DoesNotContain("passwordHash", me.ToString(), StringComparison.OrdinalIgnoreCase);
    }

    [Fact] // AC-AUTH-02 (+ the failed attempt is logged)
    public async Task Wrong_password_is_generic_and_logged()
    {
        var u = await Seed.UserAsync(fx);
        var r = await Login(NewClient(), u.Username, "totally-wrong-password");
        Assert.Equal((HttpStatusCode.Unauthorized, "invalid_credentials"), await Shape(r));
        await using var db = fx.NewContext();
        Assert.True(await db.SecurityEvents.AnyAsync(e => e.Action == "login" && e.Outcome == "failure" && e.ActorId == u.Id));
    }

    [Fact] // AC-AUTH-03
    public async Task Password_typed_with_different_case_is_rejected()
    {
        var u = await Seed.UserAsync(fx);
        Assert.Equal(HttpStatusCode.Unauthorized, (await Login(NewClient(), u.Username, Seed.Password.ToUpperInvariant())).StatusCode);
    }

    [Fact] // AC-AUTH-04
    public async Task Username_typed_with_different_case_succeeds()
    {
        var u = await Seed.UserAsync(fx, "MixedCaseUser" + Guid.NewGuid().ToString("N")[..6]);
        Assert.Equal(HttpStatusCode.NoContent, (await Login(NewClient(), u.Username.ToUpperInvariant(), Seed.Password)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await Login(NewClient(), u.Username.ToLowerInvariant(), Seed.Password)).StatusCode);
    }

    [Fact] // AC-AUTH-05 and AC-AUTH-09 together: deactivated / unknown / wrong give the identical response
    public async Task Deactivated_unknown_and_wrong_password_are_indistinguishable()
    {
        var off = await Seed.UserAsync(fx, active: false); var on = await Seed.UserAsync(fx);
        var a = await Login(NewClient(), off.Username, Seed.Password); var b = await Login(NewClient(), "no-such-" + Guid.NewGuid().ToString("N")[..8], Seed.Password); var d = await Login(NewClient(), on.Username, "wrong-wrong-wrong-1");
        var (sa, sb, sd) = (await Shape(a), await Shape(b), await Shape(d));
        Assert.Equal(sa, sb); Assert.Equal(sb, sd); Assert.Equal((HttpStatusCode.Unauthorized, "invalid_credentials"), sa);
    }

    [Fact] // AC-AUTH-06
    public async Task Logout_ends_the_session_and_requires_the_csrf_token()
    {
        var u = await Seed.UserAsync(fx); var c = NewClient(); await Login(c, u.Username, Seed.Password);
        var csrf = await CsrfOf(c);
        var noToken = await c.PostAsync("/auth/logout", null);
        Assert.Equal((HttpStatusCode.Forbidden, "csrf"), await Shape(noToken));
        Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/me")).StatusCode);                              // still logged in
        Assert.Equal(HttpStatusCode.NoContent, (await c.SendAsync(PostWithCsrf("/auth/logout", csrf))).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/me")).StatusCode);
    }

    [Fact] // AC-AUTH-06: the old token is dead server-side, not just removed from the browser
    public async Task A_copied_session_cookie_stops_working_after_logout()
    {
        var u = await Seed.UserAsync(fx); var c = NewClient(); var r = await Login(c, u.Username, Seed.Password);
        var cookie = r.Headers.GetValues("Set-Cookie").Single(x => x.StartsWith("ga_session=")).Split(';')[0];
        var csrf = await CsrfOf(c); await c.SendAsync(PostWithCsrf("/auth/logout", csrf));
        var replay = new HttpRequestMessage(HttpMethod.Get, "/me"); replay.Headers.Add("Cookie", cookie);
        Assert.Equal(HttpStatusCode.Unauthorized, (await new HttpClient(_factory.Server.CreateHandler()) { BaseAddress = _factory.Server.BaseAddress }.SendAsync(replay)).StatusCode);
    }

    [Theory] // AC-AUTH-07: no registration surface exists
    [InlineData("/auth/register")] [InlineData("/register")] [InlineData("/signup")] [InlineData("/auth/signup")] [InlineData("/users")]
    public async Task No_sign_up_endpoint_exists_for_anonymous_callers(string path)
    {
        var r = await NewClient().PostAsJsonAsync(path, new { username = "x", password = "y" });
        Assert.True(r.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.NotFound or HttpStatusCode.MethodNotAllowed, $"{path} returned {(int)r.StatusCode}");
        Assert.False(r.IsSuccessStatusCode);
    }

    [Fact] // AC-AUTH-08: every mapped endpoint (present and future) rejects anonymous callers, except the explicit public list
    public async Task Every_mapped_endpoint_requires_a_session_except_health_and_login()
    {
        var sources = _factory.Services.GetRequiredService<EndpointDataSource>().Endpoints.OfType<RouteEndpoint>().ToList();
        var allowed = new HashSet<string> { "/health", "/auth/login" };
        var checkedCount = 0;
        foreach (var e in sources)
        {
            var path = "/" + e.RoutePattern.RawText!.TrimStart('/'); var methods = e.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? ["GET"];
            if (allowed.Contains(path)) continue;
            foreach (var m in methods)
            {
                var url = System.Text.RegularExpressions.Regex.Replace(path, @"\{[^}]+\}", "1");
                var r = await NewClient().SendAsync(new HttpRequestMessage(new HttpMethod(m), url));
                Assert.True(r.StatusCode == HttpStatusCode.Unauthorized, $"{m} {path} returned {(int)r.StatusCode} without a session");
                Assert.Equal("unauthenticated", Code(await Json(r))); checkedCount++;
            }
        }
        Assert.True(checkedCount >= 2, "expected at least /me and /auth/logout to be checked");   // guards against an empty enumeration passing vacuously
    }

    [Theory] // unknown routes disclose nothing either
    [InlineData("/assets")] [InlineData("/dashboard")] [InlineData("/anything-else")]
    public async Task Unknown_or_future_routes_return_no_data_without_a_session(string path)
        => Assert.True((await NewClient().GetAsync(path)).StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.NotFound);

    [Fact] public async Task Health_stays_public() => Assert.Equal(HttpStatusCode.OK, (await NewClient().GetAsync("/health")).StatusCode);

    [Fact]
    public async Task Five_failures_lock_for_15_minutes_then_login_works_again()
    {
        var u = await Seed.UserAsync(fx); var c = NewClient();
        for (var i = 0; i < 4; i++) Assert.Equal(HttpStatusCode.Unauthorized, (await Login(c, u.Username, "wrong-wrong-wrong-1")).StatusCode);
        var fifth = await Login(c, u.Username, "wrong-wrong-wrong-1");
        Assert.Equal(HttpStatusCode.TooManyRequests, fifth.StatusCode); Assert.True(fifth.Headers.Contains("Retry-After"));
        Assert.Equal("too_many_attempts", Code(await Json(fifth)));
        Assert.Equal(HttpStatusCode.TooManyRequests, (await Login(c, u.Username, Seed.Password)).StatusCode);   // correct password during the lock
        _factory.Clock.Advance(TimeSpan.FromMinutes(16));
        Assert.Equal(HttpStatusCode.NoContent, (await Login(c, u.Username, Seed.Password)).StatusCode);
    }

    [Fact]
    public async Task Session_expires_after_30_minutes_idle_and_activity_extends_it()
    {
        var u = await Seed.UserAsync(fx); var c = NewClient(); await Login(c, u.Username, Seed.Password);
        _factory.Clock.Advance(TimeSpan.FromMinutes(25)); Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/me")).StatusCode);   // activity at 25 min
        _factory.Clock.Advance(TimeSpan.FromMinutes(25)); Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/me")).StatusCode);   // 50 min total but only 25 idle
        _factory.Clock.Advance(TimeSpan.FromMinutes(31)); Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/me")).StatusCode);
    }

    [Fact]
    public async Task Session_ends_after_12_hours_even_when_active()
    {
        var u = await Seed.UserAsync(fx); var c = NewClient(); await Login(c, u.Username, Seed.Password);
        for (var i = 0; i < 28; i++) { _factory.Clock.Advance(TimeSpan.FromMinutes(25)); Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/me")).StatusCode); }   // 11 h 40 m, never idle for 30 min
        _factory.Clock.Advance(TimeSpan.FromMinutes(25));                                                     // 12 h 05 m: absolute limit reached although the session was active
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/me")).StatusCode);
    }

    [Fact] // FR-USR-07: deactivation / role change take effect on the very next request
    public async Task Deactivation_and_role_change_apply_on_the_next_request()
    {
        var u = await Seed.UserAsync(fx, role: Roles.Admin); var c = NewClient(); await Login(c, u.Username, Seed.Password);
        await using (var db = fx.NewContext()) await db.Users.Where(x => x.Id == u.Id).ExecuteUpdateAsync(s => s.SetProperty(x => x.Role, Roles.Viewer));
        Assert.Equal("viewer", (await Json(await c.GetAsync("/me"))).GetProperty("role").GetString());
        await using (var db = fx.NewContext()) await db.Users.Where(x => x.Id == u.Id).ExecuteUpdateAsync(s => s.SetProperty(x => x.Active, false));
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/me")).StatusCode);
    }

    [Fact]
    public async Task Login_rotates_the_session_and_the_id_is_stored_only_as_a_hash()
    {
        var u = await Seed.UserAsync(fx); var c = NewClient();
        var r1 = await Login(c, u.Username, Seed.Password); var t1 = r1.Headers.GetValues("Set-Cookie").Single(x => x.StartsWith("ga_session=")).Split(';')[0]["ga_session=".Length..];
        var r2 = await Login(c, u.Username, Seed.Password); var t2 = r2.Headers.GetValues("Set-Cookie").Single(x => x.StartsWith("ga_session=")).Split(';')[0]["ga_session=".Length..];
        Assert.NotEqual(t1, t2);
        await using var db = fx.NewContext();
        var ids = await db.Sessions.Where(s => s.UserId == u.Id).Select(s => s.IdHash).ToListAsync();
        Assert.Single(ids);                               // the first session was discarded on re-login
        Assert.DoesNotContain(t1, ids); Assert.DoesNotContain(t2, ids); Assert.Equal(64, ids[0].Length);
    }

    [Fact]
    public async Task Failed_and_successful_logins_never_write_passwords_to_the_security_log()
    {
        var u = await Seed.UserAsync(fx); await Login(NewClient(), u.Username, "leaky-secret-attempt-1"); await Login(NewClient(), u.Username, Seed.Password);
        await using var db = fx.NewContext();
        var dump = string.Join('\n', (await db.SecurityEvents.ToListAsync()).Select(e => $"{e.Action}|{e.Outcome}|{e.TargetType}|{e.TargetId}|{e.Ip}|{e.RequestId}"));
        Assert.DoesNotContain("leaky-secret", dump); Assert.DoesNotContain(Seed.Password, dump);
    }
}
