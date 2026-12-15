namespace GeoAssets.Domain.Auth;

/// <summary>Technical username validity (BR-19 covers uniqueness/case only; no further format is mandated by the business):
/// non-empty after trimming, at most 100 characters (the login limit), no control or line-break characters.</summary>
public static class UsernameRules
{
    public const int MaxLength = 100;

    public static bool IsValid(string? username)
    {
        if (string.IsNullOrWhiteSpace(username)) return false;
        var t = username.Trim();
        return t.Length <= MaxLength && !t.Any(char.IsControl);
    }
}
