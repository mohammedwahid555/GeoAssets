using System.Security.Cryptography;
using System.Text;
using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;

namespace GeoAssets.Application.Auth;

public enum LoginOutcome { Success, InvalidCredentials, TooManyAttempts }
public sealed record LoginResult(LoginOutcome Outcome, string? Token = null, TimeSpan? RetryAfter = null);

/// <summary>Derives the per-session CSRF token from the raw session token (spec §5.9). The cookie is HttpOnly, so only the client that
/// legitimately received the token from GET /me can send it; a cross-site request cannot read it.</summary>
public static class Csrf
{
    public static string TokenFor(string sessionToken)
        => Convert.ToBase64String(SHA256.HashData(Encoding.UTF8.GetBytes("csrf:" + sessionToken))).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}

/// <summary>T-01-1 (spec §5.9): same generic outcome for unknown / wrong / deactivated; lock after N consecutive failures per (username, IP);
/// timing equalised for unknown users; counters reset on success; session id rotated on login.</summary>
public sealed class AuthService(IUserStore users, ISessionStore sessions, ILoginAttemptStore attempts, IPasswordHasher hasher, ISecurityLog log, IClock clock, AuthOptions options)
{
    public async Task<LoginResult> LoginAsync(string? username, string? password, string? ip, string? requestId, CancellationToken ct)
    {
        var now = clock.UtcNow;
        // Over-long input can never be valid and must not become a hashing-cost attack; same generic answer, no work.
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrEmpty(password) || username.Length > 100 || password.Length > PasswordPolicy.MaxLength * 4)
            return new LoginResult(LoginOutcome.InvalidCredentials);

        var key = UserKeys.Of(username);
        var attemptKey = key + "|" + (ip ?? "?");
        var state = await attempts.GetAsync(attemptKey, ct);
        if (state?.LockedUntil is { } until)
        {
            if (until > now) return new LoginResult(LoginOutcome.TooManyAttempts, RetryAfter: until - now);   // not extended while locked
            await attempts.ResetAsync(attemptKey, ct);                                                        // lock expired → fresh count
        }

        var user = await users.FindByKeyAsync(key, ct);
        // Always run exactly one hash verification, against a dummy hash when the user is unknown (timing equalisation).
        var passwordOk = hasher.Verify(password, user?.PasswordHash ?? hasher.DummyHash);
        if (user is null || !user.Active || !passwordOk)
        {
            var s = await attempts.RecordFailureAsync(attemptKey, now, options.MaxFailures, options.LockDuration, ct);
            var locked = s.LockedUntil is { } l && l > now;
            await log.WriteAsync(new SecurityEventData("login", locked ? "locked" : "failure", user?.Id, user is null ? null : "user", user?.Id.ToString(), ip, requestId), ct);
            return locked ? new LoginResult(LoginOutcome.TooManyAttempts, RetryAfter: s.LockedUntil - now) : new LoginResult(LoginOutcome.InvalidCredentials);
        }

        await attempts.ResetAsync(attemptKey, ct);
        if (hasher.NeedsRehash(user.PasswordHash)) await users.SetPasswordHashAsync(user.Id, hasher.Hash(password), ct);   // raise parameters transparently
        var token = await sessions.CreateAsync(user.Id, ip, now, options.AbsoluteLifetime, ct);
        await log.WriteAsync(new SecurityEventData("login", "success", user.Id, "user", user.Id.ToString(), ip, requestId), ct);
        return new LoginResult(LoginOutcome.Success, token);
    }

    public async Task LogoutAsync(string token, long? actorId, string? ip, string? requestId, CancellationToken ct)
    {
        await sessions.DeleteAsync(token, ct);
        await log.WriteAsync(new SecurityEventData("logout", "success", actorId, "user", actorId?.ToString(), ip, requestId), ct);
    }

    public Task<User?> ValidateSessionAsync(string token, CancellationToken ct) => sessions.ValidateAsync(token, clock.UtcNow, options.IdleTimeout, ct);
}
