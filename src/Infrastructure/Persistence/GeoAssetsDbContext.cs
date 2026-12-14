using GeoAssets.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using NetTopologySuite.Geometries;

namespace GeoAssets.Infrastructure.Persistence;

public class GeoAssetsDbContext(DbContextOptions<GeoAssetsDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Session> Sessions => Set<Session>();
    public DbSet<LoginAttempt> LoginAttempts => Set<LoginAttempt>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Asset> Assets => Set<Asset>();
    public DbSet<Image> Images => Set<Image>();
    public DbSet<KsaBoundary> KsaBoundaries => Set<KsaBoundary>();
    public DbSet<SecurityEvent> SecurityEvents => Set<SecurityEvent>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasPostgresExtension("postgis");
        b.HasSequence<long>("assets_number_seq").StartsAt(100000).IncrementsBy(1);

        b.Entity<User>(e =>
        {
            e.ToTable("users", t => { t.HasCheckConstraint("ck_users_role", "role in ('admin','viewer')"); t.HasCheckConstraint("ck_users_key_nonempty", "char_length(username_key) > 0"); });
            e.HasKey(x => x.Id); e.Property(x => x.Id).UseIdentityAlwaysColumn();
            e.Property(x => x.Username).HasColumnName("username").IsRequired();
            e.Property(x => x.UsernameKey).HasColumnName("username_key").IsRequired();
            e.Property(x => x.DisplayName).HasColumnName("display_name").IsRequired();
            e.Property(x => x.PasswordHash).HasColumnName("password_hash").IsRequired();
            e.Property(x => x.Role).HasColumnName("role").IsRequired();
            e.Property(x => x.Active).HasColumnName("active");
            e.Property(x => x.Version).HasColumnName("version").HasDefaultValue(1);
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("now()");
            e.HasIndex(x => x.UsernameKey).IsUnique();
        });

        b.Entity<Session>(e =>
        {
            e.ToTable("sessions"); e.HasKey(x => x.IdHash);
            e.Property(x => x.IdHash).HasColumnName("id_hash");
            e.Property(x => x.UserId).HasColumnName("user_id");
            e.Property(x => x.CreatedAt).HasColumnName("created_at");
            e.Property(x => x.LastSeenAt).HasColumnName("last_seen_at");
            e.Property(x => x.ExpiresAt).HasColumnName("expires_at");
            e.Property(x => x.Ip).HasColumnName("ip");
            e.HasOne<User>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(x => x.UserId);
        });

        b.Entity<LoginAttempt>(e =>
        {
            e.ToTable("login_attempts"); e.HasKey(x => x.Key);
            e.Property(x => x.Key).HasColumnName("key");
            e.Property(x => x.Failures).HasColumnName("failures");
            e.Property(x => x.FirstFailureAt).HasColumnName("first_failure_at");
            e.Property(x => x.LockedUntil).HasColumnName("locked_until");
        });

        b.Entity<Category>(e =>
        {
            e.ToTable("categories"); e.HasKey(x => x.Id); e.Property(x => x.Id).UseIdentityAlwaysColumn();
            e.Property(x => x.NameAr).HasColumnName("name_ar").IsRequired();
            e.Property(x => x.NameEn).HasColumnName("name_en").IsRequired();
            e.Property(x => x.NameArKey).HasColumnName("name_ar_key").IsRequired();
            e.Property(x => x.NameEnKey).HasColumnName("name_en_key").IsRequired();
            e.Property(x => x.Version).HasColumnName("version").HasDefaultValue(1);
            e.HasIndex(x => x.NameArKey).IsUnique();
            e.HasIndex(x => x.NameEnKey).IsUnique();
        });

        b.Entity<Asset>(e =>
        {
            e.ToTable("assets", t =>
            {
                t.HasCheckConstraint("ck_assets_status", "status in ('good','maintenance','out')");
                t.HasCheckConstraint("ck_assets_name_len", "char_length(name) between 1 and 100");   // code points (FR-AST-10)
                t.HasCheckConstraint("ck_assets_notes_len", "notes is null or char_length(notes) <= 1000");
            });
            e.HasKey(x => x.Id); e.Property(x => x.Id).UseIdentityAlwaysColumn();
            e.Property(x => x.Number).HasColumnName("number").HasDefaultValueSql("nextval('assets_number_seq')");
            e.Property<string>("NumberText").HasColumnName("number_text").HasComputedColumnSql("number::text", stored: true);
            e.Property(x => x.Name).HasColumnName("name").IsRequired();
            e.Property(x => x.NameSearch).HasColumnName("name_search").IsRequired();
            e.Property(x => x.Notes).HasColumnName("notes");
            e.Property(x => x.CategoryId).HasColumnName("category_id");
            e.Property(x => x.Status).HasColumnName("status").IsRequired();
            e.Property(x => x.Location).HasColumnName("location").HasColumnType("geography(Point,4326)");
            e.Property(x => x.ImageId).HasColumnName("image_id");
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("now()");
            e.Property(x => x.DeletedAt).HasColumnName("deleted_at");
            e.Property(x => x.Version).HasColumnName("version").HasDefaultValue(1);
            e.HasOne<Category>().WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);   // category-in-use protection (§5.2)
            e.HasIndex(x => x.Number).IsUnique();
            e.HasIndex(x => x.Location).HasMethod("gist");
            e.HasIndex(x => x.CategoryId).HasFilter("deleted_at is null").HasDatabaseName("ix_assets_category_active");
        });

        b.Entity<Image>(e =>
        {
            e.ToTable("images", t => t.HasCheckConstraint("ck_images_state", "state in ('active','pending_delete')"));
            e.HasKey(x => x.Id);
            e.Property(x => x.AssetId).HasColumnName("asset_id");
            e.Property(x => x.Mime).HasColumnName("mime").IsRequired();
            e.Property(x => x.Bytes).HasColumnName("bytes");
            e.Property(x => x.Sha256).HasColumnName("sha256").IsRequired();
            e.Property(x => x.State).HasColumnName("state").IsRequired();
            e.Property(x => x.CreatedAt).HasColumnName("created_at").HasDefaultValueSql("now()");
            e.HasOne<Asset>().WithMany().HasForeignKey(x => x.AssetId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(x => x.AssetId).IsUnique().HasFilter("state = 'active'").HasDatabaseName("ux_images_asset_active");
        });

        b.Entity<KsaBoundary>(e =>
        {
            e.ToTable("ksa_boundary"); e.HasKey(x => x.Id); e.Property(x => x.Id).UseIdentityAlwaysColumn();
            e.Property(x => x.Source).HasColumnName("source").IsRequired();
            e.Property(x => x.Licence).HasColumnName("licence").IsRequired();
            e.Property(x => x.SourceVersion).HasColumnName("source_version").IsRequired();
            e.Property(x => x.Sha256).HasColumnName("sha256").IsRequired();
            e.Property(x => x.Geom).HasColumnName("geom").HasColumnType("geometry(MultiPolygon,4326)");
            e.HasIndex(x => x.Geom).HasMethod("gist");
        });

        b.Entity<SecurityEvent>(e =>
        {
            e.ToTable("security_event_log"); e.HasKey(x => x.Id); e.Property(x => x.Id).UseIdentityAlwaysColumn();
            e.Property(x => x.Ts).HasColumnName("ts").HasDefaultValueSql("now()");
            e.Property(x => x.RequestId).HasColumnName("request_id");
            e.Property(x => x.ActorId).HasColumnName("actor_id");
            e.Property(x => x.Action).HasColumnName("action").IsRequired();
            e.Property(x => x.TargetType).HasColumnName("target_type");
            e.Property(x => x.TargetId).HasColumnName("target_id");
            e.Property(x => x.Ip).HasColumnName("ip");
            e.Property(x => x.Outcome).HasColumnName("outcome").IsRequired();
            e.HasIndex(x => x.Ts);
        });
    }
}

public static class PersistenceSetup
{
    public static DbContextOptionsBuilder<GeoAssetsDbContext> Configure(this DbContextOptionsBuilder<GeoAssetsDbContext> o, string connectionString)
    { o.UseNpgsql(connectionString, n => n.UseNetTopologySuite()); return o; }
}

/// <summary>Design-time factory so `dotnet ef` needs no running API (connection string only used for provider selection).</summary>
public class DesignTimeFactory : Microsoft.EntityFrameworkCore.Design.IDesignTimeDbContextFactory<GeoAssetsDbContext>
{
    public GeoAssetsDbContext CreateDbContext(string[] args)
    {
        var cs = Environment.GetEnvironmentVariable("ConnectionStrings__Default") ?? "Host=localhost;Database=geoassets_design";
        return new GeoAssetsDbContext(new DbContextOptionsBuilder<GeoAssetsDbContext>().Configure(cs).Options);
    }
}
