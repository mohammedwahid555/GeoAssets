namespace GeoAssets.Domain.Auth;

/// <summary>Spec §5.9 / OI-ENG-06: minimum 15 characters, maximum 128, any Unicode, no composition rules;
/// rejected if equal to the username or on the built-in common list (no external service).</summary>
public static class PasswordPolicy
{
    public const int MinLength = 15, MaxLength = 128;

    // Only entries that would otherwise pass the length rule matter; kept small and reviewable. Compared case-insensitively.
    private static readonly HashSet<string> Common = new(StringComparer.OrdinalIgnoreCase)
    {
        "passwordpassword", "password1234567", "1234567890123456", "123456789012345", "qwertyuiopasdfgh", "qwertyuiop123456",
        "iloveyouiloveyou", "administrator123", "administratoradmin", "welcome1234567890", "letmeinletmein1", "abcdefghijklmnop",
        "passwordpassword1", "p@ssw0rdp@ssw0rd", "changemechangeme", "11111111111111111", "000000000000000", "aaaaaaaaaaaaaaaa",
        "geoassetsgeoassets", "saudiarabia123456", "123456789abcdefg", "1q2w3e4r5t6y7u8i",
    };

    /// <summary>Returns null when acceptable, otherwise the stable error code (<c>weak_password</c>).</summary>
    public static string? Validate(string? password, string? username)
    {
        if (password is null) return "weak_password";
        var len = new System.Globalization.StringInfo(password).LengthInTextElements;   // user-perceived characters, so Arabic combining marks do not inflate the count
        if (len < MinLength || len > MaxLength) return "weak_password";
        if (username is not null && string.Equals(password, username, StringComparison.OrdinalIgnoreCase)) return "weak_password";
        if (Common.Contains(password)) return "weak_password";
        if (password.Distinct().Count() <= 2) return "weak_password";   // e.g. "xyxyxyxyxyxyxyxy"
        return null;
    }
}
