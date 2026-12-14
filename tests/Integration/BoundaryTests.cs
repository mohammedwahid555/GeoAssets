using GeoAssets.Infrastructure.Boundary;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Integration;

/// <summary>T-00-4 Tests: 20 known inside / 12 known outside places (evals/boundary-source/compare.js), checksum, atomic replace, loud failure.</summary>
[Trait("Category", "Db")]
public class BoundaryTests(DbFixture fx) : IClassFixture<DbFixture>
{
    private static readonly Dictionary<string, (double Lon, double Lat)> Inside = new()
    {
        ["Riyadh"] = (46.68, 24.71), ["Jeddah Corniche"] = (39.12, 21.58), ["Dammam"] = (50.10, 26.43), ["Al Khobar"] = (50.20, 26.28),
        ["Jubail"] = (49.66, 27.01), ["Yanbu"] = (38.06, 24.09), ["Jazan"] = (42.55, 16.89), ["Duba"] = (35.70, 27.35), ["Haql"] = (34.94, 29.28),
        ["Al Wajh"] = (36.45, 26.24), ["Arar"] = (41.02, 30.97), ["Rafha"] = (43.50, 29.62), ["Najran"] = (44.13, 17.49), ["Sharurah"] = (47.11, 17.47),
        ["Khafji"] = (48.49, 28.42), ["Al Bahah"] = (41.47, 20.01), ["Madinah"] = (39.61, 24.47), ["Makkah"] = (39.83, 21.42), ["Tabuk"] = (36.57, 28.38), ["Abha"] = (42.51, 18.22),
    };
    private static readonly Dictionary<string, (double Lon, double Lat)> Outside = new()
    {
        ["Manama"] = (50.58, 26.23), ["Kuwait City"] = (47.98, 29.37), ["Aqaba"] = (35.00, 29.53), ["Eilat"] = (34.95, 29.56), ["Dubai"] = (55.27, 25.20),
        ["Sanaa"] = (44.21, 15.35), ["Doha"] = (51.53, 25.29), ["Amman"] = (35.93, 31.95), ["Baghdad"] = (44.36, 33.31), ["Sharm el-Sheikh"] = (34.33, 27.91),
        ["Red Sea mid-point"] = (37.0, 20.0), ["Gulf mid-point"] = (51.0, 27.5),
    };

    private static readonly Lazy<Task<byte[]>> File = new(async () =>
    {
        var cache = Path.Combine(Path.GetTempPath(), "geoassets-" + BoundarySources.GeoBoundariesSau.ExpectedSha256[..12] + ".geojson");
        if (System.IO.File.Exists(cache)) return await System.IO.File.ReadAllBytesAsync(cache);
        using var http = new HttpClient { Timeout = TimeSpan.FromMinutes(2) };
        var bytes = await BoundaryLoader.DownloadAsync(BoundarySources.GeoBoundariesSau, http);   // a failed download fails the test; it is never skipped
        await System.IO.File.WriteAllBytesAsync(cache, bytes);
        return bytes;
    });

    private async Task<bool> Covered(double lon, double lat)
    {
        await using var db = fx.NewContext();
        return await db.Database.SqlQuery<bool>($"select ST_Covers(geom, ST_SetSRID(ST_MakePoint({lon}, {lat}), 4326)) as \"Value\" from ksa_boundary").SingleAsync();
    }

    [Fact]
    public async Task Loads_pinned_file_valid_and_known_places_are_classified_correctly()
    {
        await using (var db = fx.NewContext())
        {
            var r = await new BoundaryLoader(db).LoadAsync(await File.Value, BoundarySources.GeoBoundariesSau);
            Assert.True(r.IsValid); Assert.True(r.Polygons > 1);
        }
        foreach (var (name, p) in Inside) Assert.True(await Covered(p.Lon, p.Lat), name + " must be inside");
        foreach (var (name, p) in Outside) Assert.False(await Covered(p.Lon, p.Lat), name + " must be outside");
        Assert.Equal(20, Inside.Count); Assert.Equal(12, Outside.Count);

        await using var chk = fx.NewContext();
        var row = await chk.KsaBoundaries.SingleAsync();   // source/licence/version/checksum are recorded
        Assert.Contains("ODbL", row.Licence); Assert.Equal(BoundarySources.GeoBoundariesSau.ExpectedSha256, row.Sha256);
    }

    [Fact]
    public async Task Reload_replaces_the_single_row_atomically()
    {
        await using var db = fx.NewContext();
        var loader = new BoundaryLoader(db);
        await loader.LoadAsync(await File.Value, BoundarySources.GeoBoundariesSau);
        await loader.LoadAsync(await File.Value, BoundarySources.GeoBoundariesSau);
        await using var chk = fx.NewContext();
        Assert.Equal(1, await chk.KsaBoundaries.CountAsync());
    }

    [Fact]
    public async Task Tampered_file_is_refused_and_nothing_changes()
    {
        await using var db = fx.NewContext();
        await new BoundaryLoader(db).LoadAsync(await File.Value, BoundarySources.GeoBoundariesSau);
        var tampered = (byte[])(await File.Value).Clone(); tampered[tampered.Length / 2] ^= 0x01;
        await Assert.ThrowsAsync<BoundaryChecksumException>(() => new BoundaryLoader(db).LoadAsync(tampered, BoundarySources.GeoBoundariesSau));
        await using var chk = fx.NewContext();
        Assert.Equal(1, await chk.KsaBoundaries.CountAsync());   // the previous boundary is intact
    }

    [Fact]
    public async Task Invalid_geometry_fails_loudly_and_keeps_the_previous_boundary()
    {
        await using var db = fx.NewContext();
        await new BoundaryLoader(db).LoadAsync(await File.Value, BoundarySources.GeoBoundariesSau);
        // a self-intersecting "bow-tie" polygon with a matching checksum
        var bowtie = """{"type":"FeatureCollection","features":[{"type":"Feature","properties":{},"geometry":{"type":"Polygon","coordinates":[[[0,0],[2,2],[2,0],[0,2],[0,0]]]}}]}"""u8.ToArray();
        var info = BoundarySources.GeoBoundariesSau with { ExpectedSha256 = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(bowtie)).ToLowerInvariant() };
        await Assert.ThrowsAsync<BoundaryInvalidException>(() => new BoundaryLoader(db).LoadAsync(bowtie, info));
        await using var chk = fx.NewContext();
        Assert.Equal(BoundarySources.GeoBoundariesSau.ExpectedSha256, (await chk.KsaBoundaries.SingleAsync()).Sha256);
    }
}
