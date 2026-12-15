using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;

namespace GeoAssets.Application.Auth;

public enum FirstAdminResult { Created, AdminAlreadyExists, UsernameTaken }

public interface IFirstAdminStore
{
    /// <summary>Atomic: serialised by a database lock, creates the user only if no Admin exists at all.</summary>
    Task<FirstAdminResult> TryCreateFirstAdminAsync(User admin, CancellationToken ct);
}

public enum BootstrapOutcome { Created, AdminAlreadyExists, UsernameTaken, InvalidUsername, WeakPassword }

/// <summary>T-00-5 (spec §5.9): creates the very first Admin; refuses once any Admin exists. The password is hashed here and never logged or returned.</summary>
public sealed class BootstrapAdminService(IPasswordHasher hasher, IFirstAdminStore store, ISecurityLog log)
{
    public async Task<BootstrapOutcome> RunAsync(string username, string? displayName, string password, CancellationToken ct)
    {
        if (!UsernameRules.IsValid(username)) return BootstrapOutcome.InvalidUsername;
        if (PasswordPolicy.Validate(password, username.Trim()) is not null) return BootstrapOutcome.WeakPassword;
        var name = username.Trim();
        var user = new User { Username = name, UsernameKey = UserKeys.Of(name), DisplayName = string.IsNullOrWhiteSpace(displayName) ? name : displayName.Trim(), PasswordHash = hasher.Hash(password), Role = Roles.Admin, Active = true };
        var r = await store.TryCreateFirstAdminAsync(user, ct);
        if (r == FirstAdminResult.Created) await log.WriteAsync(new SecurityEventData("bootstrap_admin", "success", user.Id, "user", user.Id.ToString()), ct);
        return r switch { FirstAdminResult.Created => BootstrapOutcome.Created, FirstAdminResult.UsernameTaken => BootstrapOutcome.UsernameTaken, _ => BootstrapOutcome.AdminAlreadyExists };
    }
}
