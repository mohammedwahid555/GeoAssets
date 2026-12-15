using GeoAssets.Domain.Entities;

namespace GeoAssets.Domain.Auth;

public sealed record UserPatch(string? DisplayName, string? Role, bool? Active);
public enum ChangeVerdict { Allowed, SelfChange, LastAdmin }

/// <summary>Pure rules for FR-USR-05/06, BR-14/15. The caller supplies the number of OTHER active Admins counted inside the serialising lock.</summary>
public static class UserChangeRules
{
    public static ChangeVerdict Evaluate(long actorId, User target, UserPatch patch, int otherActiveAdmins)
    {
        var changesRole = patch.Role is not null && patch.Role != target.Role;
        var deactivates = patch.Active == false && target.Active;
        if (target.Id == actorId && (changesRole || deactivates)) return ChangeVerdict.SelfChange;      // checked first (spec §5.2)
        var wasActiveAdmin = target.Active && target.Role == Roles.Admin;
        var removesAdmin = wasActiveAdmin && ((patch.Role is { } r && r != Roles.Admin) || patch.Active == false);
        return removesAdmin && otherActiveAdmins == 0 ? ChangeVerdict.LastAdmin : ChangeVerdict.Allowed;
    }
}

/// <summary>Field validation producing stable per-field codes (translated by the client).</summary>
public static class UserValidation
{
    public const int DisplayNameMax = 100;

    public static Dictionary<string, string> Create(string? username, string? displayName, string? password, string? role)
    {
        var f = new Dictionary<string, string>();
        if (string.IsNullOrWhiteSpace(username)) f["username"] = "required"; else if (!UsernameRules.IsValid(username)) f["username"] = "invalid";
        DisplayName(displayName, f, required: true);
        if (role is null || !Roles.All.Contains(role)) f["role"] = "invalid";
        if (PasswordPolicy.Validate(password, username?.Trim()) is { } p) f["password"] = p;
        return f;
    }

    public static Dictionary<string, string> Update(string? displayName, string? role)
    {
        var f = new Dictionary<string, string>();
        if (displayName is not null) DisplayName(displayName, f, required: true);
        if (role is not null && !Roles.All.Contains(role)) f["role"] = "invalid";
        return f;
    }

    private static void DisplayName(string? v, Dictionary<string, string> f, bool required)
    {
        var t = v?.Trim() ?? "";
        if (required && t.Length == 0) f["displayName"] = "required";
        else if (new System.Globalization.StringInfo(t).LengthInTextElements > DisplayNameMax) f["displayName"] = "too_long";
        else if (t.Any(char.IsControl)) f["displayName"] = "invalid";
    }
}
