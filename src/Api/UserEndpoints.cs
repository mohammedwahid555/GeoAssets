using System.Security.Claims;
using GeoAssets.Application.Users;
using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;
using Microsoft.AspNetCore.Authorization;

namespace GeoAssets.Api;

public sealed record UserDto(long Id, string Username, string DisplayName, string Role, bool Active, int Version, DateTimeOffset CreatedAt)
{
    public static UserDto Of(User u) => new(u.Id, u.Username, u.DisplayName, u.Role, u.Active, u.Version, u.CreatedAt);   // never carries the password hash
}
public sealed record CreateUserRequest(string? Username, string? DisplayName, string? Password, string? Role);
public sealed record UpdateUserRequest(string? DisplayName, string? Role, bool? Active, int? Version);
public sealed record ResetPasswordRequest(string? Password, int? Version);

/// <summary>Admin-only user management (FR-USR-01…07). There is deliberately no DELETE route and no self-service password route (BR-13, FR-USR-04).</summary>
public sealed class UserEndpoints : IEndpointModule
{
    private static long Actor(HttpContext c) => long.Parse(c.User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private static string? Ip(HttpContext c) => c.Connection.RemoteIpAddress?.ToString();
    private static IResult Validation(HttpContext c, IReadOnlyDictionary<string, string> f) => Results.Json(new ApiError("validation", c.TraceIdentifier, f.ToDictionary(x => x.Key, x => x.Value)), statusCode: 400);

    private static IResult Failure(HttpContext c, UserUpdateResult r) => r.Status switch
    {
        UpdateStatus.NotFound => Results.Json(new ApiError("not_found", c.TraceIdentifier), statusCode: 404),
        UpdateStatus.VersionConflict => Results.Json(new ApiError("version_conflict", c.TraceIdentifier, Latest: UserDto.Of(r.User!)), statusCode: 409),
        UpdateStatus.SelfChange => Results.Json(new ApiError("self_change", c.TraceIdentifier), statusCode: 403),
        UpdateStatus.LastAdmin => Results.Json(new ApiError("last_admin", c.TraceIdentifier), statusCode: 409),
        _ => throw new InvalidOperationException("not a failure"),
    };

    public void Map(IEndpointRouteBuilder app)
    {
        var g = app.MapGroup("/users").RequireAuthorization(Policies.AdminOnly);

        g.MapGet("", async (UserService svc, CancellationToken ct) => Results.Ok((await svc.ListAsync(ct)).Select(UserDto.Of)));

        g.MapPost("", async (CreateUserRequest r, HttpContext c, UserService svc, CancellationToken ct) =>
        {
            var res = await svc.CreateAsync(Actor(c), new CreateUserCommand(r.Username, r.DisplayName, r.Password, r.Role), Ip(c), c.TraceIdentifier, ct);
            if (res.Fields is not null) return Validation(c, res.Fields);
            return res.Status == CreateStatus.UsernameTaken
                ? Results.Json(new ApiError("username_taken", c.TraceIdentifier, new Dictionary<string, string> { ["username"] = "username_taken" }), statusCode: 409)
                : Results.Created($"/users/{res.User!.Id}", UserDto.Of(res.User));
        });

        g.MapPatch("{id:long}", async (long id, UpdateUserRequest r, HttpContext c, UserService svc, CancellationToken ct) =>
        {
            if (r.Version is null) return Validation(c, new Dictionary<string, string> { ["version"] = "required" });
            var res = await svc.UpdateAsync(Actor(c), id, new UserPatch(r.DisplayName, r.Role, r.Active), r.Version.Value, Ip(c), c.TraceIdentifier, ct);
            if (res.Fields is not null) return Validation(c, res.Fields);
            return res.Outcome!.Status == UpdateStatus.Ok ? Results.Ok(UserDto.Of(res.Outcome.User!)) : Failure(c, res.Outcome);
        });

        g.MapPost("{id:long}/password", async (long id, ResetPasswordRequest r, HttpContext c, UserService svc, CancellationToken ct) =>
        {
            var (outcome, fields) = await svc.ResetPasswordAsync(Actor(c), id, r.Password, r.Version, Ip(c), c.TraceIdentifier, ct);
            if (fields is not null) return Results.Json(new ApiError("weak_password", c.TraceIdentifier, fields.ToDictionary(x => x.Key, x => x.Value)), statusCode: 400);
            return outcome!.Status == UpdateStatus.Ok ? Results.NoContent() : Failure(c, outcome);
        });
    }
}
