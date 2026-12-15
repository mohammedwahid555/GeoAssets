using GeoAssets.Domain.Auth;

namespace GeoAssets.Unit;

public class PasswordPolicyTests
{
    [Theory]
    [InlineData("a1b2c3d4e5f6g7h")]                 // exactly 15
    [InlineData("correct horse battery staple")]    // passphrase, spaces allowed
    [InlineData("كلمة مرور طويلة وآمنة جدا")]       // Arabic is accepted
    public void Accepts_reasonable_passwords(string p) => Assert.Null(PasswordPolicy.Validate(p, "someone"));

    [Fact] public void Rejects_14_characters() => Assert.Equal("weak_password", PasswordPolicy.Validate("a1b2c3d4e5f6g7", "u"));
    [Fact] public void Accepts_128_and_rejects_129()
    {
        Assert.Null(PasswordPolicy.Validate(string.Concat(Enumerable.Range(0, 128).Select(i => (char)('a' + i % 26 + (i / 26 % 2 == 0 ? 0 : 0)))), "u"));
        Assert.Equal("weak_password", PasswordPolicy.Validate(new string('a', 64) + new string('b', 65), "u"));
    }
    [Fact] public void Rejects_password_equal_to_username_ignoring_case() => Assert.Equal("weak_password", PasswordPolicy.Validate("Administrator-User-1", "administrator-user-1"));
    [Theory]
    [InlineData("passwordpassword")] [InlineData("PASSWORDPASSWORD")] [InlineData("1234567890123456")]
    public void Rejects_common_passwords_case_insensitively(string p) => Assert.Equal("weak_password", PasswordPolicy.Validate(p, "u"));
    [Fact] public void Rejects_trivial_repetition() => Assert.Equal("weak_password", PasswordPolicy.Validate("abababababababab", "u"));
    [Fact] public void No_composition_rules_lowercase_only_is_fine() => Assert.Null(PasswordPolicy.Validate("thequickbrownfoxjumps", "u"));
    [Fact] public void Null_is_weak() => Assert.Equal("weak_password", PasswordPolicy.Validate(null, "u"));
}

public class UserKeysTests
{
    [Theory]
    [InlineData("Ahmed", "ahmed")] [InlineData("  AHMED ", "ahmed")] [InlineData("Åsa", "åsa")]
    public void Key_is_trimmed_and_case_insensitive(string input, string key) => Assert.Equal(key, UserKeys.Of(input));
    [Fact] public void Same_key_for_composed_and_decomposed_unicode() => Assert.Equal(UserKeys.Of("\u00C5sa"), UserKeys.Of("A\u030Asa"));
}
