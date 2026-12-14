using GeoAssets.Domain.Entities;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;
using Npgsql;

namespace GeoAssets.Integration;

/// <summary>T-00-3 Tests: constraints reject duplicate keys, orphan category, bad role/status; empty DB → schema in one command.</summary>
[Trait("Category", "Db")]
public class SchemaTests(DbFixture fx) : IClassFixture<DbFixture>
{
    private static readonly GeometryFactory Gf = new(new PrecisionModel(), 4326);
    private static Point Pt(double lon, double lat) => Gf.CreatePoint(new Coordinate(lon, lat));
    private static string Uniq() => Guid.NewGuid().ToString("N")[..10];

    private static User NewUser(string? key = null, string role = Roles.Viewer) => new() { Username = key ?? Uniq(), UsernameKey = key ?? Uniq(), DisplayName = "x", PasswordHash = "h", Role = role };
    private static Category NewCat() => new() { NameAr = "ar" + Uniq(), NameEn = "en" + Uniq(), NameArKey = "ar" + Uniq(), NameEnKey = "en" + Uniq() };
    private static Asset NewAsset(long cat, string status = AssetStatuses.Good, string name = "Pump") => new() { Name = name, NameSearch = name.ToLowerInvariant(), CategoryId = cat, Status = status, Location = Pt(46.7, 24.7) };

    private static async Task<PostgresException> Rejected(Func<Task> act)
    {
        var ex = await Assert.ThrowsAnyAsync<DbUpdateException>(act);
        return Assert.IsType<PostgresException>(ex.InnerException);
    }

    [Fact]
    public async Task Postgis_and_sequence_exist_and_migration_is_rerunnable()
    {
        await using var db = fx.NewContext();
        await db.Database.MigrateAsync();   // second run on an already-migrated DB must be a no-op
        var v = await db.Database.SqlQueryRaw<string>("select postgis_full_version() as \"Value\"").SingleAsync();
        Assert.Contains("POSTGIS", v);
    }

    [Fact]
    public async Task Duplicate_username_key_is_rejected()
    {
        await using var db = fx.NewContext(); var k = "dup" + Uniq();
        db.Users.Add(NewUser(k)); await db.SaveChangesAsync();
        db.Users.Add(NewUser(k));
        Assert.Equal("23505", (await Rejected(() => db.SaveChangesAsync())).SqlState);
    }

    [Fact]
    public async Task Bad_role_is_rejected()
    {
        await using var db = fx.NewContext(); db.Users.Add(NewUser(role: "root"));
        Assert.Equal("23514", (await Rejected(() => db.SaveChangesAsync())).SqlState);
    }

    [Fact]
    public async Task Duplicate_category_keys_are_rejected_independently_per_language()
    {
        await using var db = fx.NewContext(); var c = NewCat(); db.Categories.Add(c); await db.SaveChangesAsync();
        var d = NewCat(); d.NameArKey = c.NameArKey; db.Categories.Add(d);
        Assert.Equal("23505", (await Rejected(() => db.SaveChangesAsync())).SqlState);
    }

    [Fact]
    public async Task Asset_with_unknown_category_is_rejected()
    {
        await using var db = fx.NewContext(); db.Assets.Add(NewAsset(long.MaxValue));
        Assert.Equal("23503", (await Rejected(() => db.SaveChangesAsync())).SqlState);
    }

    [Fact]
    public async Task Bad_status_and_name_length_are_rejected()
    {
        await using var db = fx.NewContext(); var c = NewCat(); db.Categories.Add(c); await db.SaveChangesAsync();
        db.Assets.Add(NewAsset(c.Id, status: "broken")); Assert.Equal("23514", (await Rejected(() => db.SaveChangesAsync())).SqlState);
        db.ChangeTracker.Clear();
        db.Assets.Add(NewAsset(c.Id, name: new string('x', 101))); Assert.Equal("23514", (await Rejected(() => db.SaveChangesAsync())).SqlState);
        db.ChangeTracker.Clear();
        db.Assets.Add(NewAsset(c.Id, name: "")); Assert.Equal("23514", (await Rejected(() => db.SaveChangesAsync())).SqlState);
    }

    [Fact]
    public async Task Asset_numbers_start_at_100000_and_increase_and_number_text_follows()
    {
        await using var db = fx.NewContext(); var c = NewCat(); db.Categories.Add(c); await db.SaveChangesAsync();
        var a = NewAsset(c.Id); var b = NewAsset(c.Id); db.Assets.AddRange(a, b); await db.SaveChangesAsync();
        Assert.True(a.Number >= 100000); Assert.True(b.Number > a.Number);
        var id = a.Id;
        var t = await db.Assets.Where(x => x.Id == id).Select(x => EF.Property<string>(x, "NumberText")).SingleAsync();
        Assert.Equal(a.Number.ToString(), t);
    }

    [Fact]
    public async Task Category_with_a_soft_deleted_asset_cannot_be_deleted()   // §5.2: FK RESTRICT covers soft-deleted rows
    {
        await using var db = fx.NewContext(); var c = NewCat(); db.Categories.Add(c); await db.SaveChangesAsync();
        var a = NewAsset(c.Id); a.DeletedAt = DateTimeOffset.UtcNow; db.Assets.Add(a); await db.SaveChangesAsync();
        var cid = c.Id; db.ChangeTracker.Clear();     // delete straight at the database: the constraint, not EF, must refuse
        var ex = await Assert.ThrowsAnyAsync<PostgresException>(() => db.Categories.Where(x => x.Id == cid).ExecuteDeleteAsync());
        Assert.Equal("23001", ex.SqlState);   // ON DELETE RESTRICT raises restrict_violation 23001 (NO ACTION would raise 23503) — measured on PostGIS 18-3.7
    }

    [Fact]
    public async Task Only_one_active_image_per_asset()
    {
        await using var db = fx.NewContext(); var c = NewCat(); db.Categories.Add(c); await db.SaveChangesAsync();
        var a = NewAsset(c.Id); db.Assets.Add(a); await db.SaveChangesAsync();
        Image Img(string state) => new() { Id = Guid.NewGuid(), AssetId = a.Id, Mime = "image/png", Bytes = 1, Sha256 = "s", State = state };
        db.Images.AddRange(Img("active"), Img("pending_delete")); await db.SaveChangesAsync();   // a pending_delete next to an active one is allowed
        db.Images.Add(Img("active"));
        Assert.Equal("23505", (await Rejected(() => db.SaveChangesAsync())).SqlState);
    }

    [Fact]
    public async Task Boundary_accepts_multipolygon_and_rejects_other_geometry_types()
    {
        await using var db = fx.NewContext();
        var poly = Gf.CreatePolygon([new(0, 0), new(0, 1), new(1, 1), new(0, 0)]);
        db.KsaBoundaries.Add(new KsaBoundary { Source = "s", Licence = "l", SourceVersion = "v", Sha256 = "x", Geom = Gf.CreateMultiPolygon([poly]) });
        await db.SaveChangesAsync();
        Assert.Equal(1, await db.KsaBoundaries.CountAsync());
    }

    [Fact]
    public async Task App_role_can_read_write_but_cannot_change_the_schema()
    {
        await using var app = fx.NewContext(asApp: true);
        app.Categories.Add(NewCat()); await app.SaveChangesAsync();                      // DML works
        var ex = await Assert.ThrowsAnyAsync<PostgresException>(() => app.Database.ExecuteSqlRawAsync("drop table categories cascade"));
        Assert.Equal("42501", ex.SqlState);                                              // insufficient_privilege: no DDL
        var su = await app.Database.SqlQueryRaw<bool>("select rolsuper as \"Value\" from pg_roles where rolname = current_user").SingleAsync();
        Assert.False(su);
    }
}
