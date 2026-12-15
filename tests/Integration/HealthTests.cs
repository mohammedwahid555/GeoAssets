using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace GeoAssets.Integration;

public class HealthTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Health_returns_ok_with_request_id_and_needs_no_database()
    {
        var res = await factory.CreateClient().GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.True(res.Headers.Contains("X-Request-Id"));
    }

    [Fact]
    public async Task Unexpected_failure_returns_the_error_model_without_any_internal_detail()   // spec §4.2: no stack, no SQL, no connection string
    {
        using var broken = new ApiFactory("Host=127.0.0.1;Port=1;Database=nodb;Username=nouser;Password=super-secret-pw;Timeout=1;Command Timeout=1");
        var res = await broken.CreateClient().PostAsJsonAsync("/auth/login", new { username = "someone", password = "some-password-1234" });   // needs the database, which is unreachable
        Assert.Equal(HttpStatusCode.InternalServerError, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"code\":\"internal\"", body);
        Assert.Contains("requestId", body);
        foreach (var leak in new[] { "super-secret-pw", "127.0.0.1", "nouser", "Npgsql", "   at " }) Assert.DoesNotContain(leak, body);
    }
}
