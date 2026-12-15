using GeoAssets.Domain.Entities;

namespace GeoAssets.Application.Auth;

public interface IClock { DateTimeOffset UtcNow { get; } }

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string hash);
    bool NeedsRehash(string hash);
    /// <summary>A valid hash of a throw-away password, used to equalise timing for unknown users.</summary>
    string DummyHash { get; }
}

public interface IUserStore
{
    Task<User?> FindByKeyAsync(string usernameKey, CancellationToken ct);
    Task SetPasswordHashAsync(long userId, string hash, CancellationToken ct);
}

public interface ISessionStore
{
    /// <summary>Creates a session and returns the raw token (only its hash is stored).</summary>
    Task<string> CreateAsync(long userId, string? ip, DateTimeOffset now, TimeSpan absoluteLifetime, CancellationToken ct);
    /// <summary>Validates idle/absolute expiry, <b>reloads the user row</b> and rejects deactivated users; refreshes last-seen.</summary>
    Task<User?> ValidateAsync(string token, DateTimeOffset now, TimeSpan idleTimeout, CancellationToken ct);
    Task DeleteAsync(string token, CancellationToken ct);
    Task DeleteAllForUserAsync(long userId, CancellationToken ct);
}

public sealed record AttemptState(int Failures, DateTimeOffset? LockedUntil);

public interface ILoginAttemptStore
{
    Task<AttemptState?> GetAsync(string key, CancellationToken ct);
    /// <summary>Atomic increment; sets the lock when the threshold is reached.</summary>
    Task<AttemptState> RecordFailureAsync(string key, DateTimeOffset now, int maxFailures, TimeSpan lockFor, CancellationToken ct);
    Task ResetAsync(string key, CancellationToken ct);
}

/// <summary>Technical/security events only: no before/after values, no secrets, no submitted passwords or unknown usernames (BR-12, spec §5.7).</summary>
public sealed record SecurityEventData(string Action, string Outcome, long? ActorId = null, string? TargetType = null, string? TargetId = null, string? Ip = null, string? RequestId = null);

public interface ISecurityLog { Task WriteAsync(SecurityEventData e, CancellationToken ct); }

public sealed record AuthOptions
{
    public TimeSpan IdleTimeout { get; init; } = TimeSpan.FromMinutes(30);
    public TimeSpan AbsoluteLifetime { get; init; } = TimeSpan.FromHours(12);
    public int MaxFailures { get; init; } = 5;
    public TimeSpan LockDuration { get; init; } = TimeSpan.FromMinutes(15);
}
