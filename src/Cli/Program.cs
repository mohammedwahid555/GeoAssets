using GeoAssets.Infrastructure.Boundary;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

// Operator commands (spec §5.9 / T-00-4). Connection string: ConnectionStrings__Default (never printed).
//   migrate                         empty database → full schema, re-runnable
//   bootstrap-admin --username <u> ...   first Admin (refuses if any Admin exists)
//   load-boundary [--file <path>]   verify checksum, load/replace the KSA boundary (downloads the pinned file if --file is absent)
var cs = Environment.GetEnvironmentVariable("ConnectionStrings__Default");
if (string.IsNullOrWhiteSpace(cs)) { Console.Error.WriteLine("ConnectionStrings__Default is not set."); return 2; }
var options = new DbContextOptionsBuilder<GeoAssetsDbContext>().Configure(cs).Options;
await using var db = new GeoAssetsDbContext(options);

try
{
    switch (args.FirstOrDefault())
    {
        case "migrate":
            await db.Database.MigrateAsync();
            Console.WriteLine("Schema is up to date.");
            return 0;
        case "load-boundary":
        {
            var fi = Array.IndexOf(args, "--file");
            var info = BoundarySources.GeoBoundariesSau;
            var bytes = fi >= 0 ? await File.ReadAllBytesAsync(args[fi + 1]) : await BoundaryLoader.DownloadAsync(info, new HttpClient());
            var r = await new BoundaryLoader(db).LoadAsync(bytes, info);
            Console.WriteLine($"Boundary loaded: {r.Polygons} polygons, {r.Vertices} vertices, valid={r.IsValid}, sha256={r.Sha256}");
            Console.WriteLine("Attribution: (c) OpenStreetMap contributors (ODbL 1.0) — see NOTICE-DATA.md");
            return 0;
        }
        case "bootstrap-admin":
            return await GeoAssets.Cli.Commands.BootstrapAdminAsync(args, Console.In, Console.Out, Console.Error, Environment.GetEnvironmentVariable, db);
        default:
            Console.Error.WriteLine("Usage: migrate | load-boundary [--file <path>] | bootstrap-admin --username <name> [--generate | --password-stdin]");
            return 2;
    }
}
catch (Exception e) when (e is BoundaryChecksumException or BoundaryInvalidException)
{
    Console.Error.WriteLine(e.Message);
    return 1;
}
