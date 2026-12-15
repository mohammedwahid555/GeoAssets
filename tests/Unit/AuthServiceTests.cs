using GeoAssets.Application.Auth;
using GeoAssets.Domain.Auth;
using GeoAssets.Domain.Entities;
using GeoAssets.Infrastructure.Auth;

namespace GeoAssets.Unit;

/// <summary>T-01-1 rules against in-memory fakes: lockout, timing equalisation, generic outcomes. (The HTTP/DB behaviour is covered by integration tests.)</summary>
public class AuthServiceTests
{
    private sealed class FakeClock : IClock { public DateTimeOffset UtcNow { get; set; } = new(2026, 12, 15, 10, 0, 0, TimeSpan.Zero); }
    private sealed class CountingHasher(IPasswordHasher inner) : IPasswordHasher
    {
        public int Verifies; public string? LastVerifiedHash;
        public string Hash(string p) => inner.Hash(p);
        public bool Verify(string p, string h) { Verifies++; LastVerifiedHash = h; return inner.Verify(p, h); }
        public bool NeedsRehash(string h) => inner.NeedsRehash(h);
        public string DummyHash => inner.DummyHash;
    }
    private sealed class Users : IUserStore
    {
        public readonly Dictionary<string, User> ByKey = new();
        public Task<User?> FindByKeyAsync(string k, CancellationToken ct) => Task.FromResult(ByKey.GetValueOrDefault(k));
        public Task SetPasswordHashAsync(long id, string h, CancellationToken ct) { foreach (var u in ByKey.Values.Where(u => u.Id == id)) u.PasswordHash = h; return Task.CompletedTask; }
    }
    private sealed class Sessions : ISessionStore
    {
        public int Created;
        public Task<string> CreateAsync(long u, string? ip, DateTimeOffset n, TimeSpan a, CancellationToken ct) => Task.FromResult("tok" + ++Created);
        public Task<User?> ValidateAsync(string t, DateTimeOffset n, TimeSpan i, CancellationToken ct) => Task.FromResult<User?>(null);
        public Task DeleteAsync(string t, CancellationToken ct) => Task.CompletedTask;
        public Task DeleteAllForUserAsync(long u, CancellationToken ct) => Task.CompletedTask;
    }
    private sealed class Attempts : ILoginAttemptStore
    {
        public readonly Dictionary<string, AttemptState> S = new();
        public Task<AttemptState?> GetAsync(string k, CancellationToken ct) => Task.FromResult(S.GetValueOrDefault(k));
        public Task<AttemptState> RecordFailureAsync(string k, DateTimeOffset now, int max, TimeSpan lockFor, CancellationToken ct)
        {
            var f = (S.GetValueOrDefault(k)?.Failures ?? 0) + 1;
            return Task.FromResult(S[k] = new AttemptState(f, f >= max ? now + lockFor : S.GetValueOrDefault(k)?.LockedUntil));
        }
        public Task ResetAsync(string k, CancellationToken ct) { S.Remove(k); return Task.CompletedTask; }
    }
    private sealed class Log : ISecurityLog { public readonly List<SecurityEventData> E = []; public Task WriteAsync(SecurityEventData e, CancellationToken ct) { E.Add(e); return Task.CompletedTask; } }

    private readonly FakeClock _clock = new(); private readonly Users _users = new(); private readonly Attempts _attempts = new(); private readonly Sessions _sessions = new(); private readonly Log _log = new();
    private readonly CountingHasher _hasher = new(new Argon2PasswordHasher(new Argon2Options(MemoryKiB: 1024, Iterations: 1, Parallelism: 1)));   // light parameters: speed only
    private AuthService Svc => new(_users, _sessions, _attempts, _hasher, _log, _clock, new AuthOptions());
    private const string Pw = "a-long-enough-password";

    public AuthServiceTests() => _users.ByKey["ahmed"] = new User { Id = 7, Username = "Ahmed", UsernameKey = "ahmed", PasswordHash = _hasher.Hash(Pw), Role = Roles.Admin, Active = true };

    private Task<LoginResult> Login(string u, string p, string ip = "1.1.1.1") => Svc.LoginAsync(u, p, ip, "rid", default);

    [Fact] public async Task Correct_login_succeeds_case_insensitive_username() => Assert.Equal(LoginOutcome.Success, (await Login("AHMED", Pw)).Outcome);
    [Fact] public async Task Password_is_case_sensitive() => Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("ahmed", Pw.ToUpperInvariant())).Outcome);
    [Fact] public async Task Unknown_wrong_and_deactivated_give_the_same_outcome()
    {
        _users.ByKey["off"] = new User { Id = 8, UsernameKey = "off", PasswordHash = _hasher.Hash(Pw), Active = false };
        Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("nobody", Pw)).Outcome);
        Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("ahmed", "wrong-wrong-wrong")).Outcome);
        Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("off", Pw)).Outcome);
    }
    [Fact] public async Task Unknown_user_still_costs_one_hash_verification_against_the_dummy_hash()   // timing-equalisation smoke
    {
        await Login("nobody", Pw);
        Assert.Equal(1, _hasher.Verifies); Assert.Equal(_hasher.DummyHash, _hasher.LastVerifiedHash);
    }
    [Fact] public async Task Fifth_consecutive_failure_locks_and_the_correct_password_is_then_refused()
    {
        for (var i = 0; i < 4; i++) Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("ahmed", "bad-bad-bad-bad")).Outcome);
        var fifth = await Login("ahmed", "bad-bad-bad-bad");
        Assert.Equal(LoginOutcome.TooManyAttempts, fifth.Outcome); Assert.NotNull(fifth.RetryAfter);
        Assert.Equal(LoginOutcome.TooManyAttempts, (await Login("ahmed", Pw)).Outcome);       // still locked: no verification, no extension
    }
    [Fact] public async Task Lock_is_per_username_and_ip_so_it_cannot_lock_the_real_user_out_from_elsewhere()
    {
        for (var i = 0; i < 5; i++) await Login("ahmed", "bad-bad-bad-bad", ip: "6.6.6.6");
        Assert.Equal(LoginOutcome.TooManyAttempts, (await Login("ahmed", Pw, ip: "6.6.6.6")).Outcome);
        Assert.Equal(LoginOutcome.Success, (await Login("ahmed", Pw, ip: "1.1.1.1")).Outcome);   // lock-out abuse from another address does not affect the owner
    }
    [Fact] public async Task Unknown_username_is_locked_exactly_like_a_real_one()   // no enumeration through the lock
    {
        for (var i = 0; i < 4; i++) await Login("ghost", "bad-bad-bad-bad");
        Assert.Equal(LoginOutcome.TooManyAttempts, (await Login("ghost", "bad-bad-bad-bad")).Outcome);
    }
    [Fact] public async Task Lock_expires_after_15_minutes_and_counters_restart()
    {
        for (var i = 0; i < 5; i++) await Login("ahmed", "bad-bad-bad-bad");
        _clock.UtcNow += TimeSpan.FromMinutes(14); Assert.Equal(LoginOutcome.TooManyAttempts, (await Login("ahmed", Pw)).Outcome);
        _clock.UtcNow += TimeSpan.FromMinutes(2);  Assert.Equal(LoginOutcome.Success, (await Login("ahmed", Pw)).Outcome);
        Assert.False(_attempts.S.ContainsKey("ahmed|1.1.1.1"));   // reset on success
    }
    [Fact] public async Task Success_resets_the_failure_counter()
    {
        for (var i = 0; i < 4; i++) await Login("ahmed", "bad-bad-bad-bad");
        await Login("ahmed", Pw);
        for (var i = 0; i < 4; i++) Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("ahmed", "bad-bad-bad-bad")).Outcome);   // would be locked without the reset
    }
    [Fact] public async Task Security_events_never_contain_passwords_or_unknown_usernames()
    {
        await Login("ghost", "secret-guess-secret"); await Login("ahmed", "secret-guess-secret");
        Assert.All(_log.E, e => { var s = string.Join('|', e.Action, e.Outcome, e.TargetType, e.TargetId, e.Ip); Assert.DoesNotContain("secret-guess", s); Assert.DoesNotContain("ghost", s); });
        Assert.Contains(_log.E, e => e.Action == "login" && e.Outcome == "failure" && e.ActorId == 7);
    }
    [Fact] public async Task Oversized_input_is_refused_without_hashing()
    {
        Assert.Equal(LoginOutcome.InvalidCredentials, (await Login("ahmed", new string('x', 10_000))).Outcome); Assert.Equal(0, _hasher.Verifies);
    }
    [Fact] public async Task Old_hash_parameters_are_upgraded_on_login()
    {
        var weak = new Argon2PasswordHasher(new Argon2Options(MemoryKiB: 512, Iterations: 1, Parallelism: 1)).Hash(Pw);
        _users.ByKey["ahmed"].PasswordHash = weak;
        await Login("ahmed", Pw);
        Assert.NotEqual(weak, _users.ByKey["ahmed"].PasswordHash); Assert.Contains("m=1024", _users.ByKey["ahmed"].PasswordHash);
    }
}

public class Argon2HasherTests
{
    private readonly Argon2PasswordHasher _h = new(new Argon2Options(MemoryKiB: 1024, Iterations: 1, Parallelism: 1));
    [Fact] public void Hash_is_versioned_and_salted()
    {
        var a = _h.Hash("same-password-same"); var b = _h.Hash("same-password-same");
        Assert.StartsWith("$argon2id$v=19$m=1024,t=1,p=1$", a); Assert.NotEqual(a, b);
        Assert.True(_h.Verify("same-password-same", a)); Assert.False(_h.Verify("Same-password-same", a));
    }
    [Fact] public void Malformed_hash_never_verifies() { Assert.False(_h.Verify("x", "garbage")); Assert.False(_h.Verify("x", "$argon2id$v=19$m=1,t=1,p=1$!!$!!")); }
    [Fact] public void NeedsRehash_when_parameters_are_below_current()
        => Assert.True(new Argon2PasswordHasher(new Argon2Options(MemoryKiB: 2048, Iterations: 1, Parallelism: 1)).NeedsRehash(_h.Hash("pw-pw-pw-pw-pw-pw")));
}
