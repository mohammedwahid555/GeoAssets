using NetTopologySuite.Geometries;

namespace GeoAssets.Domain.Entities;

public static class Roles { public const string Admin = "admin", Viewer = "viewer"; public static readonly string[] All = [Admin, Viewer]; }
public static class AssetStatuses { public const string Good = "good", Maintenance = "maintenance", Out = "out"; public static readonly string[] All = [Good, Maintenance, Out]; }
public static class ImageStates { public const string Active = "active", PendingDelete = "pending_delete"; }

public class User
{
    public long Id { get; set; }
    public string Username { get; set; } = "";
    public string UsernameKey { get; set; } = "";      // lower-invariant(username), BR-19
    public string DisplayName { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = Roles.Viewer;
    public bool Active { get; set; } = true;
    public int Version { get; set; } = 1;
    public DateTimeOffset CreatedAt { get; set; }
}

public class Session
{
    public string IdHash { get; set; } = "";           // SHA-256 of the random 256-bit id; the id itself is never stored
    public long UserId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset LastSeenAt { get; set; }
    public DateTimeOffset ExpiresAt { get; set; }
    public string? Ip { get; set; }
}

public class LoginAttempt
{
    public string Key { get; set; } = "";              // username_key + "|" + ip
    public int Failures { get; set; }
    public DateTimeOffset FirstFailureAt { get; set; }
    public DateTimeOffset? LockedUntil { get; set; }
}

public class Category
{
    public long Id { get; set; }
    public string NameAr { get; set; } = "";
    public string NameEn { get; set; } = "";
    public string NameArKey { get; set; } = "";        // category key (spec §5.1), NOT the search normalization
    public string NameEnKey { get; set; } = "";
    public int Version { get; set; } = 1;
}

public class Asset
{
    public long Id { get; set; }
    public long Number { get; set; }                   // from assets_number_seq, starts at 100000 (BR-01)
    public string Name { get; set; } = "";
    public string NameSearch { get; set; } = "";       // search key (BR-20)
    public string? Notes { get; set; }
    public long CategoryId { get; set; }
    public string Status { get; set; } = AssetStatuses.Good;
    public Point Location { get; set; } = null!;       // geography(Point,4326), 7-decimal rounded before storing
    public Guid? ImageId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? DeletedAt { get; set; }
    public int Version { get; set; } = 1;
}

public class Image
{
    public Guid Id { get; set; }
    public long AssetId { get; set; }
    public string Mime { get; set; } = "";
    public long Bytes { get; set; }
    public string Sha256 { get; set; } = "";
    public string State { get; set; } = ImageStates.Active;
    public DateTimeOffset CreatedAt { get; set; }
}

public class KsaBoundary
{
    public long Id { get; set; }
    public string Source { get; set; } = "";
    public string Licence { get; set; } = "";
    public string SourceVersion { get; set; } = "";
    public string Sha256 { get; set; } = "";
    public MultiPolygon Geom { get; set; } = null!;
}

/// <summary>Technical/security events only — no before/after values, no secrets (BR-12, spec §5.7).</summary>
public class SecurityEvent
{
    public long Id { get; set; }
    public DateTimeOffset Ts { get; set; }
    public string? RequestId { get; set; }
    public long? ActorId { get; set; }
    public string Action { get; set; } = "";
    public string? TargetType { get; set; }
    public string? TargetId { get; set; }
    public string? Ip { get; set; }
    public string Outcome { get; set; } = "";
}
