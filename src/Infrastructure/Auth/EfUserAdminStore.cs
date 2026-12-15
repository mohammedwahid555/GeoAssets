using GeoAssets.Application.Users;
using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace GeoAssets.Infrastructure.Auth;

public sealed class EfUserAdminStore(GeoAssetsDbContext db) : IUserAdminStore
{
    // Same constant as the first-Admin bootstrap: every operation that can change the set of active Admins is serialised by it (spec §5.2).
    private const string AdminSetLock = "select pg_advisory_xact_lock(hashtext('geoassets:first-admin'))";

    public async Task<IReadOnlyList<User>> ListAsync(CancellationToken ct) => await db.Users.AsNoTracking().OrderBy(u => u.UsernameKey).ToListAsync(ct);
    public Task<User?> FindAsync(long id, CancellationToken ct) => db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);

    public async Task<CreateStatus> CreateAsync(User user, CancellationToken ct)
    {
        try { db.Users.Add(user); await db.SaveChangesAsync(ct); return CreateStatus.Created; }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: "23505" }) { db.Entry(user).State = EntityState.Detached; return CreateStatus.UsernameTaken; }
    }

    public async Task<UserUpdateResult> UpdateAsync(long actorId, long id, UserPatch patch, int expectedVersion, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        if (patch.Role is not null || patch.Active is not null) await db.Database.ExecuteSqlRawAsync(AdminSetLock, ct);

        var target = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);
        if (target is null) return new UserUpdateResult(UpdateStatus.NotFound);

        var others = await db.Users.CountAsync(u => u.Active && u.Role == Roles.Admin && u.Id != id, ct);     // counted inside the lock, excluding the target
        switch (UserChangeRules.Evaluate(actorId, target, patch, others))
        {
            case ChangeVerdict.SelfChange: return new UserUpdateResult(UpdateStatus.SelfChange);
            case ChangeVerdict.LastAdmin: return new UserUpdateResult(UpdateStatus.LastAdmin);
        }

        // One atomic statement: the version check and the write cannot be separated by another request.
        var newName = patch.DisplayName ?? target.DisplayName; var newRole = patch.Role ?? target.Role; var newActive = patch.Active ?? target.Active;
        var rows = await db.Users.Where(u => u.Id == id && u.Version == expectedVersion).ExecuteUpdateAsync(s => s
            .SetProperty(u => u.DisplayName, newName).SetProperty(u => u.Role, newRole).SetProperty(u => u.Active, newActive).SetProperty(u => u.Version, u => u.Version + 1), ct);
        var latest = await db.Users.AsNoTracking().FirstAsync(u => u.Id == id, ct);
        if (rows == 0) return new UserUpdateResult(UpdateStatus.VersionConflict, latest);

        if (target.Active && !newActive) await db.Sessions.Where(s => s.UserId == id).ExecuteDeleteAsync(ct);   // deactivation ends every session now
        await tx.CommitAsync(ct);
        return new UserUpdateResult(UpdateStatus.Ok, latest);
    }

    public async Task<UserUpdateResult> ResetPasswordAsync(long id, string newHash, int? expectedVersion, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        var rows = await db.Users.Where(u => u.Id == id && (expectedVersion == null || u.Version == expectedVersion))
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.PasswordHash, newHash).SetProperty(u => u.Version, u => u.Version + 1), ct);
        var latest = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);
        if (latest is null) return new UserUpdateResult(UpdateStatus.NotFound);
        if (rows == 0) return new UserUpdateResult(UpdateStatus.VersionConflict, latest);
        await db.Sessions.Where(s => s.UserId == id).ExecuteDeleteAsync(ct);   // the old password's sessions must not survive a reset
        await tx.CommitAsync(ct);
        return new UserUpdateResult(UpdateStatus.Ok, latest);
    }
}
