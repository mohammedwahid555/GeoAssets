using System.Security.Cryptography;
using System.Text;
using GeoAssets.Application.Auth;
using GeoAssets.Domain.Entities;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Npgsql;

namespace GeoAssets.Infrastructure.Auth;

public sealed class SystemClock : IClock { public DateTimeOffset UtcNow => DateTimeOffset.UtcNow; }

public sealed class EfUserStore(GeoAssetsDbContext db) : IUserStore
{
    public Task<User?> FindByKeyAsync(string key, CancellationToken ct) => db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.UsernameKey == key, ct);
    public async Task SetPasswordHashAsync(long id, string hash, CancellationToken ct)
        => await db.Users.Where(u => u.Id == id).ExecuteUpdateAsync(s => s.SetProperty(u => u.PasswordHash, hash), ct);
}

public sealed class EfSessionStore(GeoAssetsDbContext db) : ISessionStore
{
    public static string HashOf(string token) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token))).ToLowerInvariant();

    public async Task<string> CreateAsync(long userId, string? ip, DateTimeOffset now, TimeSpan absolute, CancellationToken ct)
    {
        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)).TrimEnd('=').Replace('+', '-').Replace('/', '_');   // 256-bit random id
        db.Sessions.Add(new Session { IdHash = HashOf(token), UserId = userId, CreatedAt = now, LastSeenAt = now, ExpiresAt = now + absolute, Ip = ip });
        await db.SaveChangesAsync(ct);
        return token;
    }

    public async Task<User?> ValidateAsync(string token, DateTimeOffset now, TimeSpan idle, CancellationToken ct)
    {
        var id = HashOf(token);
        var s = await db.Sessions.AsNoTracking().FirstOrDefaultAsync(x => x.IdHash == id, ct);
        if (s is null) return null;
        if (s.ExpiresAt <= now || s.LastSeenAt + idle <= now) { await DeleteAsync(token, ct); return null; }
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == s.UserId, ct);   // reloaded on EVERY request (FR-USR-07)
        if (user is null || !user.Active) { await DeleteAsync(token, ct); return null; }
        // Atomic touch: if another request deleted this session in the meantime (deactivation, reset, logout) zero rows change and the session is simply invalid —
        // a tracked update here threw a concurrency exception (HTTP 500) in the last-Admin race test.
        var touched = await db.Sessions.Where(x => x.IdHash == id).ExecuteUpdateAsync(u => u.SetProperty(x => x.LastSeenAt, now), ct);
        return touched == 0 ? null : user;
    }

    public async Task DeleteAsync(string token, CancellationToken ct)
    { var id = HashOf(token); await db.Sessions.Where(x => x.IdHash == id).ExecuteDeleteAsync(ct); }

    public async Task DeleteAllForUserAsync(long userId, CancellationToken ct)
        => await db.Sessions.Where(x => x.UserId == userId).ExecuteDeleteAsync(ct);
}

public sealed class EfLoginAttemptStore(GeoAssetsDbContext db) : ILoginAttemptStore
{
    public async Task<AttemptState?> GetAsync(string key, CancellationToken ct)
    {
        var a = await db.LoginAttempts.AsNoTracking().FirstOrDefaultAsync(x => x.Key == key, ct);
        return a is null ? null : new AttemptState(a.Failures, a.LockedUntil);
    }

    public async Task<AttemptState> RecordFailureAsync(string key, DateTimeOffset now, int max, TimeSpan lockFor, CancellationToken ct)
    {
        // One atomic statement: concurrent wrong guesses cannot slip past the threshold.
        var conn = (NpgsqlConnection)db.Database.GetDbConnection();
        if (conn.State != System.Data.ConnectionState.Open) await conn.OpenAsync(ct);
        await using var cmd = new NpgsqlCommand("""
            INSERT INTO login_attempts (key, failures, first_failure_at, locked_until)
            VALUES (@k, 1, @now, CASE WHEN 1 >= @max THEN @until END)
            ON CONFLICT (key) DO UPDATE SET
              failures = login_attempts.failures + 1,
              locked_until = CASE WHEN login_attempts.failures + 1 >= @max THEN @until ELSE login_attempts.locked_until END
            RETURNING failures, locked_until
            """, conn);
        cmd.Parameters.AddWithValue("k", key); cmd.Parameters.AddWithValue("now", now); cmd.Parameters.AddWithValue("max", max); cmd.Parameters.AddWithValue("until", now + lockFor);
        await using var r = await cmd.ExecuteReaderAsync(ct);
        await r.ReadAsync(ct);
        return new AttemptState(r.GetInt32(0), r.IsDBNull(1) ? null : r.GetFieldValue<DateTimeOffset>(1));
    }

    public async Task ResetAsync(string key, CancellationToken ct) => await db.LoginAttempts.Where(x => x.Key == key).ExecuteDeleteAsync(ct);
}

/// <summary>A failing log write must never block the user's request (T-01-2 Exceptions) but is always surfaced in the application log.</summary>
public sealed class ResilientSecurityLog(ISecurityLog inner, Microsoft.Extensions.Logging.ILogger<ResilientSecurityLog> logger) : ISecurityLog
{
    public async Task WriteAsync(SecurityEventData e, CancellationToken ct)
    {
        try { await inner.WriteAsync(e, ct); }
        catch (Exception ex) when (ex is not OperationCanceledException)
        { logger.LogError(ex, "Security event could not be stored: {Action}/{Outcome}", e.Action, e.Outcome); }   // no secrets are part of the event
    }
}

public sealed class EfSecurityLog(GeoAssetsDbContext db, IClock clock) : ISecurityLog
{
    public async Task WriteAsync(SecurityEventData e, CancellationToken ct)
    {
        db.SecurityEvents.Add(new SecurityEvent { Ts = clock.UtcNow, Action = e.Action, Outcome = e.Outcome, ActorId = e.ActorId, TargetType = e.TargetType, TargetId = e.TargetId, Ip = e.Ip, RequestId = e.RequestId });
        await db.SaveChangesAsync(ct);
    }
}

public sealed class EfFirstAdminStore(GeoAssetsDbContext db) : IFirstAdminStore
{
    public async Task<FirstAdminResult> TryCreateFirstAdminAsync(User admin, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        // Serialises concurrent bootstrap runs (different usernames included); released automatically at commit/rollback.
        await db.Database.ExecuteSqlRawAsync("select pg_advisory_xact_lock(hashtext('geoassets:first-admin'))", ct);
        if (await db.Users.AnyAsync(u => u.Role == Roles.Admin, ct)) return FirstAdminResult.AdminAlreadyExists;
        try
        {
            db.Users.Add(admin);
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
            return FirstAdminResult.Created;
        }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: "23505" })
        {
            return FirstAdminResult.UsernameTaken;   // unique username key (BR-19)
        }
    }
}
