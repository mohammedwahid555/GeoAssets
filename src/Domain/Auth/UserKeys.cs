using System.Text;

namespace GeoAssets.Domain.Auth;

/// <summary>Username key (BR-19): case-insensitive uniqueness; Unicode NFC + invariant lower-case. Passwords are never normalised.</summary>
public static class UserKeys
{
    public static string Of(string username) => username.Trim().Normalize(NormalizationForm.FormC).ToLowerInvariant();
}
