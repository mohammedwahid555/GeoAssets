using GeoAssets.Application.Auth;
using GeoAssets.Infrastructure.Auth;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;

namespace GeoAssets.Unit;

public class ResilientLogTests
{
    private sealed class Throwing : ISecurityLog { public Task WriteAsync(SecurityEventData e, CancellationToken ct) => throw new InvalidOperationException("db down"); }
    private sealed class Capture<T> : ILogger<T>
    {
        public readonly List<(LogLevel Level, string Msg)> Entries = [];
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
        public bool IsEnabled(LogLevel l) => true;
        public void Log<TState>(LogLevel l, EventId id, TState s, Exception? ex, Func<TState, Exception?, string> f) => Entries.Add((l, f(s, ex)));
    }

    [Fact]
    public async Task A_failing_log_write_does_not_throw_and_is_reported_in_the_application_log()
    {
        var cap = new Capture<ResilientSecurityLog>();
        await new ResilientSecurityLog(new Throwing(), cap).WriteAsync(new SecurityEventData("login", "success"), default);
        Assert.Single(cap.Entries); Assert.Equal(LogLevel.Error, cap.Entries[0].Level); Assert.Contains("login/success", cap.Entries[0].Msg);
    }

    [Fact] public async Task Cancellation_is_not_swallowed()
        => await Assert.ThrowsAsync<OperationCanceledException>(() => new ResilientSecurityLog(new CancelThrowing(), NullLogger<ResilientSecurityLog>.Instance).WriteAsync(new SecurityEventData("x", "y"), default));
    private sealed class CancelThrowing : ISecurityLog { public Task WriteAsync(SecurityEventData e, CancellationToken ct) => throw new OperationCanceledException(); }
}
