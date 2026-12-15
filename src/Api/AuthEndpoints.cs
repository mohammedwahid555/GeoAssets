using System.Security.Claims;
using GeoAssets.Application.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Options;

namespace GeoAssets.Api;

public sealed record LoginRequest(string? Username, string? Password);
public sealed record MeResponse(long Id, string Username, string DisplayName, string Role, string CsrfToken);

public sealed class AuthEndpoints : IEndpointModule
{
    public void Map(IEndpointRouteBuilder app)
    {
        // No sign-up / registration endpoint exists by design (FR-AUTH-03, BR-08).
        app.MapPost("/auth/login", [AllowAnonymous] async (LoginRequest req, HttpContext ctx, AuthService auth, IOptions<ApiSecurityOptions> sec, CancellationToken ct) =>
        {
            var ip = ctx.Connection.RemoteIpAddress?.ToString();
            var r = await auth.LoginAsync(req.Username, req.Password, ip, ctx.TraceIdentifier, ct);
            switch (r.Outcome)
            {
                case LoginOutcome.Success:
                    // rotation: any session presented with the login request is discarded before the new one is issued
                    if (ctx.Request.Cookies[AuthConstants.CookieName] is { Length: > 0 } old) await auth.LogoutAsync(old, null, ip, ctx.TraceIdentifier, ct);
                    ctx.Response.Cookies.Append(AuthConstants.CookieName, r.Token!, new CookieOptions
                    { HttpOnly = true, Secure = sec.Value.SecureCookie, SameSite = SameSiteMode.Lax, Path = "/", IsEssential = true });
                    return Results.NoContent();
                case LoginOutcome.TooManyAttempts:
                    if (r.RetryAfter is { } ra) ctx.Response.Headers.RetryAfter = ((int)Math.Ceiling(ra.TotalSeconds)).ToString();
                    return Results.Json(new ApiError("too_many_attempts", ctx.TraceIdentifier), statusCode: StatusCodes.Status429TooManyRequests);
                default:   // same body for unknown user, wrong password, deactivated user (AC-AUTH-05/09)
                    return Results.Json(new ApiError("invalid_credentials", ctx.TraceIdentifier), statusCode: StatusCodes.Status401Unauthorized);
            }
        });

        app.MapPost("/auth/logout", [Authorize(Policy = Policies.Authenticated)] async (HttpContext ctx, AuthService auth, CancellationToken ct) =>
        {
            var token = (string)ctx.Items[AuthConstants.SessionTokenItem]!;
            long.TryParse(ctx.User.FindFirstValue(ClaimTypes.NameIdentifier), out var uid);
            await auth.LogoutAsync(token, uid, ctx.Connection.RemoteIpAddress?.ToString(), ctx.TraceIdentifier, ct);
            ctx.Response.Cookies.Delete(AuthConstants.CookieName, new CookieOptions { Path = "/" });
            return Results.NoContent();
        });

        app.MapGet("/me", [Authorize(Policy = Policies.Authenticated)] (HttpContext ctx) =>
        {
            var u = ctx.User; var token = (string)ctx.Items[AuthConstants.SessionTokenItem]!;
            return Results.Ok(new MeResponse(long.Parse(u.FindFirstValue(ClaimTypes.NameIdentifier)!), u.Identity!.Name!, u.FindFirstValue("display_name")!, u.FindFirstValue(ClaimTypes.Role)!, Csrf.TokenFor(token)));
        });
    }
}
