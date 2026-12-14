using System.Security.Cryptography;
using System.Text.Json;
using GeoAssets.Domain.Entities;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;
using NetTopologySuite.IO.Converters;

namespace GeoAssets.Infrastructure.Boundary;

/// <summary>A pinned boundary data source. Licence/attribution duties: NOTICE-DATA.md and docs 01 DEC-ENG-03.</summary>
public sealed record BoundarySourceInfo(string Source, string Licence, string Version, string Url, string ExpectedSha256);

public static class BoundarySources
{
    /// <summary>geoBoundaries gbOpen SAU ADM0, layer SAU-ADM0-44563762. The layer's own metadata says ODbL 1.0 (source: OpenStreetMap, Wambacher, year 2017, build 2026-11-06) — NOT the CC BY 4.0 that applies to geoBoundaries code/derivatives.</summary>
    public static readonly BoundarySourceInfo GeoBoundariesSau = new(
        Source: "geoBoundaries gbOpen SAU ADM0 (SAU-ADM0-44563762); source data: OpenStreetMap, Wambacher",
        Licence: "ODbL 1.0 (Open Data Commons Open Database License); (c) OpenStreetMap contributors",
        Version: "2026-11-06 build, boundaryYearRepresented 2017",
        Url: "https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/SAU/ADM0/geoBoundaries-SAU-ADM0.geojson",
        ExpectedSha256: "ffb1fd510dde8866edfe0a15540c5a07be4acceda9171a792de4a86a605a3703");
}

public sealed class BoundaryChecksumException(string expected, string actual) : Exception($"Boundary file checksum mismatch: expected {expected}, got {actual}. Nothing was loaded.");
public sealed class BoundaryInvalidException(string reason) : Exception($"Boundary geometry is not valid ({reason}). Nothing was loaded; the previous boundary (if any) is unchanged.");

public sealed record BoundaryLoadResult(int Polygons, int Vertices, string Sha256, bool IsValid);

/// <summary>T-00-4: verify checksum → parse → replace the single ksa_boundary row atomically → ST_IsValid. No repair, no buffer (spec §5.5).</summary>
public sealed class BoundaryLoader(GeoAssetsDbContext db)
{
    public static async Task<byte[]> DownloadAsync(BoundarySourceInfo info, HttpClient http, CancellationToken ct = default)
        => await http.GetByteArrayAsync(info.Url, ct);

    public async Task<BoundaryLoadResult> LoadAsync(byte[] geojson, BoundarySourceInfo info, CancellationToken ct = default)
    {
        var actual = Convert.ToHexString(SHA256.HashData(geojson)).ToLowerInvariant();
        if (!string.Equals(actual, info.ExpectedSha256, StringComparison.OrdinalIgnoreCase)) throw new BoundaryChecksumException(info.ExpectedSha256, actual);

        var opts = new JsonSerializerOptions(); opts.Converters.Add(new GeoJsonConverterFactory());
        var fc = JsonSerializer.Deserialize<NetTopologySuite.Features.FeatureCollection>(geojson, opts) ?? throw new BoundaryInvalidException("empty file");
        var geom = fc.Select(f => f.Geometry).FirstOrDefault() ?? throw new BoundaryInvalidException("no geometry");
        var factory = new GeometryFactory(new PrecisionModel(), 4326);
        MultiPolygon mp = geom switch
        {
            MultiPolygon m => m,
            Polygon p => factory.CreateMultiPolygon([p]),
            _ => throw new BoundaryInvalidException("not a polygon or multipolygon"),
        };
        mp.SRID = 4326;

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await db.KsaBoundaries.ExecuteDeleteAsync(ct);
        db.KsaBoundaries.Add(new KsaBoundary { Source = info.Source, Licence = info.Licence, SourceVersion = info.Version, Sha256 = actual, Geom = mp });
        await db.SaveChangesAsync(ct);
        var check = await db.Database.SqlQuery<string>($"select case when ST_IsValid(geom) then 'valid' else ST_IsValidReason(geom) end as \"Value\" from ksa_boundary").SingleAsync(ct);
        if (check != "valid") { await tx.RollbackAsync(ct); throw new BoundaryInvalidException(check); }   // fails loudly; the old row is untouched
        await tx.CommitAsync(ct);
        return new BoundaryLoadResult(mp.NumGeometries, mp.NumPoints, actual, true);
    }
}
