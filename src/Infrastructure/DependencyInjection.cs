using GeoAssets.Application.Auth;
using GeoAssets.Infrastructure.Auth;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace GeoAssets.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddGeoAssetsInfrastructure(this IServiceCollection s, IConfiguration config)
    {
        int Num(string key, int def) => int.TryParse(config[key], out var v) ? v : def;
        // The connection string is read lazily so the API (and /health) can start without a database configured.
        s.AddDbContext<GeoAssetsDbContext>(o => o.UseNpgsql(config.GetConnectionString("Default") ?? throw new InvalidOperationException("ConnectionStrings:Default is not configured."), n => n.UseNetTopologySuite()));
        s.AddSingleton<IClock, SystemClock>();
        s.AddSingleton(new Argon2Options());
        s.AddSingleton<IPasswordHasher, Argon2PasswordHasher>();
        s.AddScoped<IUserStore, EfUserStore>();
        s.AddScoped<ISessionStore, EfSessionStore>();
        s.AddScoped<ILoginAttemptStore, EfLoginAttemptStore>();
        s.AddScoped<EfSecurityLog>();
        s.AddScoped<ISecurityLog>(sp => new ResilientSecurityLog(sp.GetRequiredService<EfSecurityLog>(), sp.GetRequiredService<Microsoft.Extensions.Logging.ILogger<ResilientSecurityLog>>()));
        s.AddScoped<IFirstAdminStore, EfFirstAdminStore>();
        s.AddScoped<GeoAssets.Application.Users.IUserAdminStore, EfUserAdminStore>();
        s.AddScoped<GeoAssets.Application.Users.UserService>();
        s.AddScoped<BootstrapAdminService>();
        s.AddSingleton(new AuthOptions
        {
            IdleTimeout = TimeSpan.FromMinutes(Num("Auth:IdleMinutes", 30)),
            AbsoluteLifetime = TimeSpan.FromHours(Num("Auth:AbsoluteHours", 12)),
            MaxFailures = Num("Auth:MaxFailures", 5),
            LockDuration = TimeSpan.FromMinutes(Num("Auth:LockMinutes", 15)),
        });
        s.AddScoped<AuthService>();
        return s;
    }
}
