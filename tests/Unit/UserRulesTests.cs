using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;

namespace GeoAssets.Unit;

public class UserRulesTests
{
    private static User U(long id, string role = Roles.Admin, bool active = true) => new() { Id = id, Role = role, Active = active };
    private static readonly UserPatch Deactivate = new(null, null, false), ToViewer = new(null, Roles.Viewer, null), Rename = new("New name", null, null);

    [Fact] public void Self_deactivation_is_rejected_before_anything_else() => Assert.Equal(ChangeVerdict.SelfChange, UserChangeRules.Evaluate(1, U(1), Deactivate, otherActiveAdmins: 0));
    [Fact] public void Self_role_change_is_rejected() => Assert.Equal(ChangeVerdict.SelfChange, UserChangeRules.Evaluate(1, U(1), ToViewer, 3));
    [Fact] public void Self_rename_and_unchanged_role_are_allowed() { Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(1), Rename, 0)); Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(1), new(null, Roles.Admin, true), 0)); }
    [Fact] public void Removing_the_last_other_admin_is_rejected() { Assert.Equal(ChangeVerdict.LastAdmin, UserChangeRules.Evaluate(1, U(2), Deactivate, 0)); Assert.Equal(ChangeVerdict.LastAdmin, UserChangeRules.Evaluate(1, U(2), ToViewer, 0)); }
    [Fact] public void Removing_an_admin_is_allowed_when_another_active_admin_remains() { Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(2), Deactivate, 1)); Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(2), ToViewer, 1)); }
    [Fact] public void Changes_to_viewers_and_inactive_admins_never_trigger_the_last_admin_rule()
    {
        Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(2, Roles.Viewer), Deactivate, 0));
        Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(2, Roles.Admin, active: false), Deactivate, 0));
        Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(2, Roles.Viewer), new(null, Roles.Admin, null), 0));   // promoting is fine
    }
    [Fact] public void Reactivating_is_allowed() => Assert.Equal(ChangeVerdict.Allowed, UserChangeRules.Evaluate(1, U(2, active: false), new(null, null, true), 0));

    [Fact] public void Create_validation_reports_each_field_with_a_stable_code()
    {
        var f = UserValidation.Create("", " ", "short", "boss");
        Assert.Equal("required", f["username"]); Assert.Equal("required", f["displayName"]); Assert.Equal("invalid", f["role"]); Assert.Equal("weak_password", f["password"]);
        Assert.Empty(UserValidation.Create("ali", "Ali", "a-long-enough-password", Roles.Viewer));
        Assert.Equal("too_long", UserValidation.Create("ali", new string('x', 101), "a-long-enough-password", Roles.Viewer)["displayName"]);
    }
}
