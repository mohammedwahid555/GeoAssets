using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace GeoAssets.Integration;

/// <summary>
/// Real PostGIS, disposable database per test class (T-00-2/T-00-3). The admin connection comes from GEOASSETS_TEST_DB.
/// A missing variable FAILS the tests (never skips): a mandatory test that did not run is not a pass.
/// Run without a database only via the explicit filter "Category!=Db" (the pipeline marks that run INCOMPLETE).
/// </summary>
public sealed class DbFixture : IAsyncLifetime
{
    public const string AppRole = "geoassets_app", AppPassword = "test-only-app-password";
    private string _admin = "", _dbName = "";
    public string ConnectionString { get; private set; } = "";
    public string AppConnectionString { get; private set; } = "";

    public async Task InitializeAsync()
    {
        _admin = Environment.GetEnvironmentVariable("GEOASSETS_TEST_DB") is { Length: > 0 } v ? v
            : throw new InvalidOperationException("GEOASSETS_TEST_DB is not set: database tests are mandatory and cannot be skipped.");
        _dbName = "ga_test_" + Guid.NewGuid().ToString("N")[..12];
        await using (var c = new NpgsqlConnection(_admin))
        {
            await c.OpenAsync();
            await Exec(c, $"""
                DO $$ BEGIN CREATE ROLE {AppRole} LOGIN PASSWORD '{AppPassword}' NOSUPERUSER NOCREATEDB NOCREATEROLE;
                EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$;   -- several fixtures start in parallel: tolerate the race
                """);
            await Exec(c, $"CREATE DATABASE {_dbName}");
        }
        var b = new NpgsqlConnectionStringBuilder(_admin) { Database = _dbName };
        ConnectionString = b.ConnectionString;
        b.Username = AppRole; b.Password = AppPassword; AppConnectionString = b.ConnectionString;
        await using var db = NewContext();
        await db.Database.MigrateAsync();
    }

    public GeoAssetsDbContext NewContext(bool asApp = false)
        => new(new DbContextOptionsBuilder<GeoAssetsDbContext>().Configure(asApp ? AppConnectionString : ConnectionString).Options);

    public async Task DisposeAsync()
    {
        if (_admin == "" || _dbName == "") return;
        NpgsqlConnection.ClearAllPools();
        await using var c = new NpgsqlConnection(_admin);
        await c.OpenAsync();
        await Exec(c, $"DROP DATABASE IF EXISTS {_dbName} WITH (FORCE)");
    }

    private static async Task Exec(NpgsqlConnection c, string sql) { await using var cmd = new NpgsqlCommand(sql, c); await cmd.ExecuteNonQueryAsync(); }
}
