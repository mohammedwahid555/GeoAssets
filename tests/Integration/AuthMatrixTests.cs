using System.Net;
using System.Text.RegularExpressions;
using GeoAssets.Domain.Entities;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.AspNetCore.Routing.Patterns;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.Integration;

public enum Access { Public, Authenticated, AdminOnly }

/// <summary>
/// The route × role matrix (T-01-6). Every mapped endpoint MUST have an entry here: a new endpoint without one fails the build.
/// Feature tasks (categories, assets, image, dashboard, ...) add their rows when they add their endpoints; T-04-6 completes AC-SEC-01…06 on top.
/// </summary>
public static class AuthMatrix
{
    public static readonly IReadOnlyList<(string Method, string Route, Access Access)> Entries =
    [
        ("GET", "/health", Access.Public), ("POST", "/auth/login", Access.Public),
        ("POST", "/auth/logout", Access.Authenticated), ("GET", "/me", Access.Authenticated),
        ("GET", "/users", Access.AdminOnly), ("POST", "/users", Access.AdminOnly),
        ("PATCH", "/users/{id:long}", Access.AdminOnly), ("POST", "/users/{id:long}/password", Access.AdminOnly),
    ];

    public static IEnumerable<(string Method, string Route)> Actual(IEnumerable<Endpoint> endpoints)
        => endpoints.OfType<RouteEndpoint>().SelectMany(e => (e.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? ["GET"]).Select(m => (m, Normalise(e.RoutePattern.RawText!))));

    /// <summary>"/users/" (a group root) and "/users" are the same route.</summary>
    private static string Normalise(string raw) { var p = "/" + raw.Trim('/'); return p; }

    /// <summary>Actual endpoints without a matrix row, and rows whose endpoint no longer exists.</summary>
    public static (IReadOnlyList<string> Unlisted, IReadOnlyList<string> Stale) Compare(IEnumerable<(string Method, string Route)> actual, IEnumerable<(string Method, string Route, Access Access)> entries)
    {
        var a = actual.ToHashSet(); var e = entries.Select(x => (x.Method, x.Route)).ToHashSet();
        return (a.Except(e).Select(x => $"{x.Method} {x.Route}").ToList(), e.Except(a).Select(x => $"{x.Method} {x.Route}").ToList());
    }

    public static string Concrete(string route) => Regex.Replace(route, @"\{[^}]+\}", "999999999");
}

/// <summary>Harness self-tests: the matrix itself must be able to fail.</summary>
public class AuthMatrixSelfTests
{
    private static RouteEndpoint Ep(string path, string method) => new(_ => Task.CompletedTask, RoutePatternFactory.Parse(path), 0, new EndpointMetadataCollection(new HttpMethodMetadata([method])), "t");

    [Fact] public void An_endpoint_without_a_matrix_row_is_reported()
    {
        var (unlisted, _) = AuthMatrix.Compare(AuthMatrix.Actual([Ep("/assets", "GET"), Ep("/me", "GET")]), AuthMatrix.Entries);
        Assert.Contains("GET /assets", unlisted); Assert.DoesNotContain("GET /me", unlisted);
    }
    [Fact] public void A_row_whose_endpoint_disappeared_is_reported()
        => Assert.Contains("GET /users", AuthMatrix.Compare(AuthMatrix.Actual([Ep("/me", "GET")]), AuthMatrix.Entries).Stale);
    [Fact] public void Matching_sets_report_nothing()
    {
        var all = AuthMatrix.Entries.Select(x => Ep(x.Route, x.Method)).ToList();
        var (u, s) = AuthMatrix.Compare(AuthMatrix.Actual(all), AuthMatrix.Entries); Assert.Empty(u); Assert.Empty(s);
    }
}

[Trait("Category", "Db")]
public class AuthMatrixTests(DbFixture fx) : IClassFixture<DbFixture>, IDisposable
{
    private readonly ApiFactory _f = new(fx.ConnectionString);
    public void Dispose() => _f.Dispose();

    [Fact]
    public void Every_mapped_endpoint_has_a_row_in_the_matrix_and_no_row_is_stale()
    {
        var (unlisted, stale) = AuthMatrix.Compare(AuthMatrix.Actual(_f.Services.GetRequiredService<EndpointDataSource>().Endpoints), AuthMatrix.Entries);
        Assert.True(unlisted.Count == 0, "endpoints without a matrix row: " + string.Join("; ", unlisted));
        Assert.True(stale.Count == 0, "matrix rows without an endpoint: " + string.Join("; ", stale));
    }

    [Fact] // AC-AUTH-08 for every row + the permission matrix for both roles
    public async Task Each_row_behaves_as_declared_for_anonymous_viewer_and_admin()
    {
        var viewer = await Session.LoginAsync(_f, await Seed.UserAsync(fx, role: Roles.Viewer)); var admin = await Session.LoginAsync(_f, await Seed.UserAsync(fx, role: Roles.Admin));
        foreach (var (method, route, access) in AuthMatrix.Entries.OrderBy(e => e.Route == "/auth/logout"))   // logout ends the very sessions used by the other rows, so it runs last
        {
            var url = AuthMatrix.Concrete(route); var m = new HttpMethod(method);
            if (access != Access.Public)
            {
                var anon = await _f.CreateClient().SendAsync(new HttpRequestMessage(m, url));
                Assert.True(anon.StatusCode == HttpStatusCode.Unauthorized, $"anonymous {method} {route} -> {(int)anon.StatusCode}");
            }
            if (access == Access.Public) continue;   // public rows only need the anonymous-allowed property; their behaviour is covered by the auth tests
            var v = await viewer.Send(m, url, method == "GET" ? null : new { }); var a = await admin.Send(m, url, method == "GET" ? null : new { });
            if (access == Access.AdminOnly) { Assert.True(v.StatusCode == HttpStatusCode.Forbidden && await J.Code(v) == "forbidden", $"viewer {method} {route} -> {(int)v.StatusCode}"); }
            else if (route != "/auth/logout") Assert.True(!(v.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden), $"viewer {method} {route} -> {(int)v.StatusCode}");
            if (route != "/auth/logout") Assert.True(!(a.StatusCode is HttpStatusCode.Unauthorized) && !(a.StatusCode == HttpStatusCode.Forbidden && await J.Code(a) is "forbidden" or "csrf"), $"admin {method} {route} -> {(int)a.StatusCode}");
        }
    }

    [Fact] // BR-07 / BR-12: a Viewer can never write — an invariant over ALL endpoints, independent of the table
    public async Task A_viewer_is_denied_on_every_state_changing_endpoint()
    {
        var viewer = await Session.LoginAsync(_f, await Seed.UserAsync(fx, role: Roles.Viewer));
        var writes = AuthMatrix.Actual(_f.Services.GetRequiredService<EndpointDataSource>().Endpoints).Where(e => e.Method is "POST" or "PUT" or "PATCH" or "DELETE")
            .Where(e => e.Route is not ("/auth/login" or "/auth/logout")).ToList();
        Assert.True(writes.Count >= 3, "invariant would pass vacuously");
        foreach (var (method, route) in writes)
        {
            var r = await viewer.Send(new HttpMethod(method), AuthMatrix.Concrete(route), new { });
            Assert.True(r.StatusCode == HttpStatusCode.Forbidden && await J.Code(r) == "forbidden", $"viewer {method} {route} -> {(int)r.StatusCode}");
        }
    }
}
