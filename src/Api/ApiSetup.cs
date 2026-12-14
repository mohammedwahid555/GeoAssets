using System.Diagnostics;
using Microsoft.AspNetCore.Diagnostics;

namespace GeoAssets.Api;

/// <summary>Error model of spec §4.2: {code, message?, fields?, latest?}. Unknown errors → 500 "internal" + request id only.</summary>
public sealed record ApiError(string Code, string? RequestId = null, IDictionary<string, string>? Fields = null, object? Latest = null);

public static class ApiSetup
{
    public const string RequestIdHeader = "X-Request-Id";

    public static IServiceCollection AddGeoAssetsApi(this IServiceCollection services, IConfiguration config)
    {
        services.AddProblemDetails();
        return services;
    }

    public static WebApplication UseGeoAssetsPipeline(this WebApplication app)
    {
        // request id first so every response and log line can carry it
        app.Use(async (ctx, next) =>
        {
            var id = Activity.Current?.TraceId.ToString() ?? Guid.NewGuid().ToString("N");
            ctx.TraceIdentifier = id;
            ctx.Response.Headers[RequestIdHeader] = id;
            await next();
        });
        // global handler: never leak stack traces or SQL (spec §4.2)
        app.UseExceptionHandler(handler => handler.Run(async ctx =>
        {
            var ex = ctx.Features.Get<IExceptionHandlerFeature>()?.Error;
            app.Logger.LogError(ex, "Unhandled error {RequestId}", ctx.TraceIdentifier);
            ctx.Response.StatusCode = StatusCodes.Status500InternalServerError;
            await ctx.Response.WriteAsJsonAsync(new ApiError("internal", ctx.TraceIdentifier));
        }));
        return app;
    }
}
