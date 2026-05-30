using Microsoft.EntityFrameworkCore;
using NyayaVerse.AuditService.Domain.Entities;

namespace NyayaVerse.AuditService.Infrastructure.Data;

public class AuditDbContext(DbContextOptions<AuditDbContext> options) : DbContext(options)
{
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<SecurityEvent> SecurityEvents => Set<SecurityEvent>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.HasDefaultSchema("audit");
        builder.Entity<AuditLog>(a =>
        {
            a.ToTable("AuditLogs");
            a.HasKey(x => x.Id);
            a.HasIndex(x => x.UserId);
            a.HasIndex(x => x.OccurredAt);
            a.HasIndex(x => x.Action);
            a.Property(x => x.OldValues).HasColumnType("nvarchar(max)");
            a.Property(x => x.NewValues).HasColumnType("nvarchar(max)");
        });
        builder.Entity<SecurityEvent>(s =>
        {
            s.ToTable("SecurityEvents");
            s.HasKey(x => x.Id);
            s.HasIndex(x => x.OccurredAt);
            s.HasIndex(x => x.EventType);
        });
    }
}
