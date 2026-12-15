using Microsoft.AspNetCore.Authorization;

namespace GeoAssets.Api;

/// <summary>Each feature maps its endpoints through a module; the startup audit (T-01-2) fails the build of the pipeline
/// if any mapped endpoint has neither an explicit policy nor an explicit [AllowAnonymous].</summary>
public interface IEndpointModule { void Map(IEndpointRouteBuilder routes); }

public static class Policies
{
    public const string Authenticated = "Authenticated", AdminOnly = "AdminOnly";

    public static IServiceCollection AddGeoAssetsPolicies(this IServiceCollection s)
    {
        s.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())      // deny by default, also for unmatched routes
            .AddPolicy(Authenticated, p => p.RequireAuthenticatedUser())
            .AddPolicy(AdminOnly, p => p.RequireAuthenticatedUser().RequireRole(GeoAssets.Domain.Entities.Roles.Admin));
        return s;
    }
}

public static class EndpointAudit
{
    /// <summary>Endpoints that carry neither authorization data nor [AllowAnonymous] (i.e. rely on the fallback only).</summary>
    public static IReadOnlyList<string> WithoutExplicitPolicy(IEnumerable<Endpoint> endpoints)
        => endpoints.OfType<RouteEndpoint>()
            .Where(e => e.Metadata.GetMetadata<IAllowAnonymous>() is null && !e.Metadata.GetOrderedMetadata<IAuthorizeData>().Any())
            .Select(e => $"{string.Join(',', e.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? ["*"])} {e.RoutePattern.RawText}")
            .ToList();
}
