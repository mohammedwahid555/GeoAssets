using System.Security.Claims;
using System.Text.Encodings.Web;
using GeoAssets.Application.Auth;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

namespace GeoAssets.Api;

public sealed class ApiSecurityOptions { public bool SecureCookie { get; set; } = true; }

public static class AuthConstants
{
    public const string Scheme = "Session", CookieName = "ga_session", CsrfHeader = "X-CSRF-Token", SessionTokenItem = "ga.session.token";
}

/// <summary>Cookie → server-side session (spec §5.9). The user row is reloaded on every request inside <c>ValidateSessionAsync</c>.</summary>
public sealed class SessionAuthenticationHandler(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory l, UrlEncoder e, IServiceProvider sp)
    : AuthenticationHandler<AuthenticationSchemeOptions>(o, l, e)
{
    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Cookies.TryGetValue(AuthConstants.CookieName, out var token) || string.IsNullOrEmpty(token)) return AuthenticateResult.NoResult();
        var user = await sp.GetRequiredService<AuthService>().ValidateSessionAsync(token, Context.RequestAborted);   // resolved lazily: requests without a cookie (e.g. /health) never touch the database
        if (user is null) return AuthenticateResult.Fail("invalid session");
        Context.Items[AuthConstants.SessionTokenItem] = token;
        var id = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), new Claim(ClaimTypes.Name, user.Username),
            new Claim("display_name", user.DisplayName), new Claim(ClaimTypes.Role, user.Role),
        ], Scheme.Name);
        return AuthenticateResult.Success(new AuthenticationTicket(new ClaimsPrincipal(id), Scheme.Name));
    }

    protected override async Task HandleChallengeAsync(AuthenticationProperties properties)
    {
        Response.StatusCode = StatusCodes.Status401Unauthorized;
        await Response.WriteAsJsonAsync(new ApiError("unauthenticated", Context.TraceIdentifier));
    }

    protected override async Task HandleForbiddenAsync(AuthenticationProperties properties)
    {
        // authorization denials are security events (spec §5.7); the route is logged, never the body or query
        long.TryParse(Context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out var uid);
        await Context.RequestServices.GetRequiredService<ISecurityLog>().WriteAsync(
            new SecurityEventData("authz_denied", "denied", uid == 0 ? null : uid, "route", Request.Method + " " + Request.Path, Context.Connection.RemoteIpAddress?.ToString(), Context.TraceIdentifier), Context.RequestAborted);
        Response.StatusCode = StatusCodes.Status403Forbidden;
        await Response.WriteAsJsonAsync(new ApiError("forbidden", Context.TraceIdentifier));
    }
}

/// <summary>State-changing requests of an authenticated session must carry the per-session CSRF token (SameSite=Lax is the first layer).</summary>
public static class CsrfMiddleware
{
    public static IApplicationBuilder UseCsrfProtection(this IApplicationBuilder app) => app.Use(async (ctx, next) =>
    {
        var unsafeMethod = !(HttpMethods.IsGet(ctx.Request.Method) || HttpMethods.IsHead(ctx.Request.Method) || HttpMethods.IsOptions(ctx.Request.Method));
        if (unsafeMethod && !ctx.Request.Path.Equals("/auth/login", StringComparison.OrdinalIgnoreCase)   // login is the one unauthenticated state change: a stale cookie must not block it
            && ctx.User.Identity?.IsAuthenticated == true && ctx.Items[AuthConstants.SessionTokenItem] is string token)
        {
            var sent = ctx.Request.Headers[AuthConstants.CsrfHeader].ToString();
            if (!System.Security.Cryptography.CryptographicOperations.FixedTimeEquals(System.Text.Encoding.UTF8.GetBytes(sent), System.Text.Encoding.UTF8.GetBytes(Csrf.TokenFor(token))))
            {
                ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
                await ctx.Response.WriteAsJsonAsync(new ApiError("csrf", ctx.TraceIdentifier));
                return;
            }
        }
        await next();
    });
}
