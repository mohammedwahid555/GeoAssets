using GeoAssets.Application.Auth;
using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;

namespace GeoAssets.Application.Users;

public enum UpdateStatus { Ok, NotFound, VersionConflict, SelfChange, LastAdmin }
public sealed record UserUpdateResult(UpdateStatus Status, User? User = null);
public enum CreateStatus { Created, UsernameTaken }

public interface IUserAdminStore
{
    Task<IReadOnlyList<User>> ListAsync(CancellationToken ct);
    Task<User?> FindAsync(long id, CancellationToken ct);
    Task<CreateStatus> CreateAsync(User user, CancellationToken ct);
    /// <summary>One transaction: serialising lock (when role/active change) → rules (<see cref="UserChangeRules"/>) → optimistic-concurrency UPDATE.
    /// Deactivation deletes the user's sessions. <c>User</c> carries the current row on Ok and on VersionConflict.</summary>
    Task<UserUpdateResult> UpdateAsync(long actorId, long id, UserPatch patch, int expectedVersion, CancellationToken ct);
    Task<UserUpdateResult> ResetPasswordAsync(long id, string newHash, int? expectedVersion, CancellationToken ct);
}

public sealed record CreateUserCommand(string? Username, string? DisplayName, string? Password, string? Role);
public sealed record CreateUserResult(CreateStatus? Status, User? User, IReadOnlyDictionary<string, string>? Fields);
public sealed record UpdateUserResult(UserUpdateResult? Outcome, IReadOnlyDictionary<string, string>? Fields);

/// <summary>T-01-4 use cases (FR-USR-01…07). Validation and hashing here; atomic rules in the store.</summary>
public sealed class UserService(IUserAdminStore store, IPasswordHasher hasher, ISecurityLog log)
{
    public Task<IReadOnlyList<User>> ListAsync(CancellationToken ct) => store.ListAsync(ct);

    public async Task<CreateUserResult> CreateAsync(long actorId, CreateUserCommand c, string? ip, string? requestId, CancellationToken ct)
    {
        var fields = UserValidation.Create(c.Username, c.DisplayName, c.Password, c.Role);
        if (fields.Count > 0) return new CreateUserResult(null, null, fields);
        var name = c.Username!.Trim();
        var user = new User { Username = name, UsernameKey = UserKeys.Of(name), DisplayName = c.DisplayName!.Trim(), PasswordHash = hasher.Hash(c.Password!), Role = c.Role!, Active = true };
        var status = await store.CreateAsync(user, ct);
        if (status == CreateStatus.Created) await log.WriteAsync(new SecurityEventData("user_created", "success", actorId, "user", user.Id.ToString(), ip, requestId), ct);
        return new CreateUserResult(status, status == CreateStatus.Created ? user : null, null);
    }

    public async Task<UpdateUserResult> UpdateAsync(long actorId, long id, UserPatch patch, int version, string? ip, string? requestId, CancellationToken ct)
    {
        var fields = UserValidation.Update(patch.DisplayName, patch.Role);
        if (fields.Count > 0) return new UpdateUserResult(null, fields);
        var normalised = patch with { DisplayName = patch.DisplayName?.Trim() };
        var r = await store.UpdateAsync(actorId, id, normalised, version, ct);
        var action = r.Status switch
        {
            UpdateStatus.Ok when patch.Active == false => "user_deactivated",
            UpdateStatus.Ok when patch.Active == true => "user_activated",
            UpdateStatus.Ok when patch.Role is not null => "user_role_changed",
            UpdateStatus.Ok => "user_updated",
            UpdateStatus.VersionConflict => "version_conflict",
            _ => "user_update_rejected",
        };
        await log.WriteAsync(new SecurityEventData(action, r.Status == UpdateStatus.Ok ? "success" : r.Status.ToString().ToLowerInvariant(), actorId, "user", id.ToString(), ip, requestId), ct);
        return new UpdateUserResult(r, null);
    }

    public async Task<(UserUpdateResult? Outcome, IReadOnlyDictionary<string, string>? Fields)> ResetPasswordAsync(long actorId, long id, string? password, int? version, string? ip, string? requestId, CancellationToken ct)
    {
        var target = await store.FindAsync(id, ct);
        if (target is null) return (new UserUpdateResult(UpdateStatus.NotFound), null);
        if (PasswordPolicy.Validate(password, target.Username) is { } code) return (null, new Dictionary<string, string> { ["password"] = code });
        var r = await store.ResetPasswordAsync(id, hasher.Hash(password!), version, ct);
        await log.WriteAsync(new SecurityEventData("password_reset", r.Status == UpdateStatus.Ok ? "success" : r.Status.ToString().ToLowerInvariant(), actorId, "user", id.ToString(), ip, requestId), ct);
        return (r, null);
    }
}
