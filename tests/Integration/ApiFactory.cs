using Microsoft.AspNetCore.Builder;
using GeoAssets.Application.Auth;
using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;
using GeoAssets.Infrastructure.Auth;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace GeoAssets.Integration;

public sealed class TestClock : IClock { public DateTimeOffset UtcNow { get; set; } = DateTimeOffset.UtcNow; public void Advance(TimeSpan t) => UtcNow += t; }

/// <summary>The real API over a real PostGIS database with a controllable clock. Cookies are not Secure only because TestServer is plain HTTP.</summary>
public sealed class ApiFactory(string connectionString, bool withTestEndpoints = false) : WebApplicationFactory<Program>
{
    public TestClock Clock { get; } = new();
    protected override void ConfigureWebHost(IWebHostBuilder b)
    {
        b.ConfigureAppConfiguration((_, c) => c.AddInMemoryCollection(new Dictionary<string, string?> { ["ConnectionStrings:Default"] = connectionString, ["Auth:SecureCookie"] = "false" }));
        b.ConfigureServices(s =>
        {
            s.RemoveAll<IClock>(); s.AddSingleton<IClock>(Clock);
            if (withTestEndpoints) s.AddSingleton<GeoAssets.Api.IEndpointModule, TestModule>();
        });
    }
}

public static class Seed
{
    public const string Password = "correct-horse-battery-1";
    private static readonly Argon2PasswordHasher Hasher = new(new Argon2Options());

    public static async Task<User> UserAsync(DbFixture fx, string? username = null, string role = Roles.Admin, bool active = true, string password = Password)
    {
        username ??= "u" + Guid.NewGuid().ToString("N")[..10];
        await using var db = fx.NewContext();
        var u = new User { Username = username, UsernameKey = UserKeys.Of(username), DisplayName = "Test " + username, PasswordHash = Hasher.Hash(password), Role = role, Active = active };
        db.Users.Add(u); await db.SaveChangesAsync();
        return u;
    }
}

/// <summary>Stand-in endpoints that exercise each policy until the real feature endpoints exist.</summary>
public sealed class TestModule : GeoAssets.Api.IEndpointModule
{
    public void Map(Microsoft.AspNetCore.Routing.IEndpointRouteBuilder r)
    {
        r.MapGet("/test/admin-only", () => Microsoft.AspNetCore.Http.Results.Ok(new { ok = true })).RequireAuthorization(GeoAssets.Api.Policies.AdminOnly);
        r.MapGet("/test/any-user", () => Microsoft.AspNetCore.Http.Results.Ok(new { ok = true })).RequireAuthorization(GeoAssets.Api.Policies.Authenticated);
    }
}
