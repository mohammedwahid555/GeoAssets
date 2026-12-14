using GeoAssets.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddGeoAssetsApi(builder.Configuration);

var app = builder.Build();
app.UseGeoAssetsPipeline();
app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.Run();

public partial class Program;   // for WebApplicationFactory in integration tests
