using System.Net;
using System.Net.Http.Json;
using GeoAssets.Api;
using GeoAssets.Domain.Entities;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Routing;
using Microsoft.AspNetCore.Routing.Patterns;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.Integration;

/// <summary>T-01-2, part 1 (no database): the audit that every mapped endpoint carries an explicit policy, and that the audit itself can fail.</summary>
public class PolicyAuditTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public void Every_mapped_endpoint_has_an_explicit_policy_or_AllowAnonymous()
    {
        var endpoints = factory.Services.GetRequiredService<EndpointDataSource>().Endpoints;
        Assert.True(endpoints.OfType<RouteEndpoint>().Count() >= 4, "audit would pass vacuously on an empty set");
        Assert.Empty(EndpointAudit.WithoutExplicitPolicy(endpoints));
    }

    [Fact]
    public void The_audit_flags_an_endpoint_that_relies_on_the_fallback_only()   // harness self-test
    {
        var bare = new RouteEndpoint(_ => Task.CompletedTask, RoutePatternFactory.Parse("/forgotten"), 0, new EndpointMetadataCollection(), "forgotten");
        Assert.Single(EndpointAudit.WithoutExplicitPolicy([bare]));
    }
}

/// <summary>T-01-2, part 2 (real database): policies, denials logged, role change effective next request, no secrets in the log.</summary>
[Trait("Category", "Db")]
public class PolicyTests(DbFixture fx) : IClassFixture<DbFixture>, IDisposable
{
    private readonly ApiFactory _factory = new(fx.ConnectionString, withTestEndpoints: true);
    public void Dispose() => _factory.Dispose();

    private async Task<HttpClient> LoggedIn(User u) { var c = _factory.CreateClient(); Assert.Equal(HttpStatusCode.NoContent, (await c.PostAsJsonAsync("/auth/login", new { username = u.Username, password = Seed.Password })).StatusCode); return c; }

    [Fact]
    public async Task Admin_only_endpoint_admin_200_viewer_403_anonymous_401()
    {
        var admin = await LoggedIn(await Seed.UserAsync(fx, role: Roles.Admin)); var viewer = await LoggedIn(await Seed.UserAsync(fx, role: Roles.Viewer));
        Assert.Equal(HttpStatusCode.OK, (await admin.GetAsync("/test/admin-only")).StatusCode);
        var denied = await viewer.GetAsync("/test/admin-only");
        Assert.Equal(HttpStatusCode.Forbidden, denied.StatusCode); Assert.Contains("\"code\":\"forbidden\"", await denied.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.Unauthorized, (await _factory.CreateClient().GetAsync("/test/admin-only")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await viewer.GetAsync("/test/any-user")).StatusCode);   // Authenticated policy admits both roles
    }

    [Fact] // FR-USR-07: the new role applies from the very next request, with the same session
    public async Task A_role_change_takes_effect_on_the_next_request()
    {
        var u = await Seed.UserAsync(fx, role: Roles.Admin); var c = await LoggedIn(u);
        Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/test/admin-only")).StatusCode);
        await using (var db = fx.NewContext()) await db.Users.Where(x => x.Id == u.Id).ExecuteUpdateAsync(s => s.SetProperty(x => x.Role, Roles.Viewer));
        Assert.Equal(HttpStatusCode.Forbidden, (await c.GetAsync("/test/admin-only")).StatusCode);
        await using (var db = fx.NewContext()) await db.Users.Where(x => x.Id == u.Id).ExecuteUpdateAsync(s => s.SetProperty(x => x.Role, Roles.Admin));
        Assert.Equal(HttpStatusCode.OK, (await c.GetAsync("/test/admin-only")).StatusCode);
    }

    [Fact]
    public async Task An_authorization_denial_is_logged_with_actor_and_route_but_no_secrets()
    {
        var u = await Seed.UserAsync(fx, role: Roles.Viewer); var c = await LoggedIn(u);
        var r = await c.GetAsync("/test/admin-only?secret=do-not-log"); Assert.Equal(HttpStatusCode.Forbidden, r.StatusCode);
        await using var db = fx.NewContext();
        var e = await db.SecurityEvents.SingleAsync(x => x.Action == "authz_denied" && x.ActorId == u.Id);
        Assert.Equal("route", e.TargetType); Assert.Equal("GET /test/admin-only", e.TargetId); Assert.Equal("denied", e.Outcome); Assert.False(string.IsNullOrEmpty(e.RequestId));
        var dump = string.Join('\n', (await db.SecurityEvents.ToListAsync()).Select(x => $"{x.Action}|{x.Outcome}|{x.TargetType}|{x.TargetId}|{x.Ip}|{x.RequestId}"));
        Assert.DoesNotContain("do-not-log", dump); Assert.DoesNotContain(Seed.Password, dump);
    }
}
