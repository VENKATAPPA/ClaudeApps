using Microsoft.EntityFrameworkCore;
using NyayaVerse.AnalyticsService.Domain.Entities;

namespace NyayaVerse.AnalyticsService.Infrastructure.Data;

public class AnalyticsDbContext(DbContextOptions<AnalyticsDbContext> options) : DbContext(options)
{
    public DbSet<UserMetric> UserMetrics => Set<UserMetric>();
    public DbSet<AIChatMetric> AIChatMetrics => Set<AIChatMetric>();
    public DbSet<CaseAnalysisMetric> CaseAnalysisMetrics => Set<CaseAnalysisMetric>();
    public DbSet<DocumentMetric> DocumentMetrics => Set<DocumentMetric>();
    public DbSet<SearchMetric> SearchMetrics => Set<SearchMetric>();
    public DbSet<CourtMetric> CourtMetrics => Set<CourtMetric>();
    public DbSet<JudgeMetric> JudgeMetrics => Set<JudgeMetric>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.HasDefaultSchema("analytics");
        builder.Entity<UserMetric>().ToTable("UserMetrics").HasIndex(u => u.LastActiveAt);
        builder.Entity<AIChatMetric>().ToTable("AIChatMetrics").HasIndex(a => a.CreatedAt);
        builder.Entity<CaseAnalysisMetric>().ToTable("CaseAnalysisMetrics").HasIndex(c => new { c.CreatedAt, c.CaseType });
        builder.Entity<DocumentMetric>().ToTable("DocumentMetrics");
        builder.Entity<SearchMetric>().ToTable("SearchMetrics").HasIndex(s => s.CreatedAt);
        builder.Entity<CourtMetric>().ToTable("CourtMetrics").HasIndex(c => c.State);
        builder.Entity<JudgeMetric>().ToTable("JudgeMetrics").HasIndex(j => j.CourtId);
    }
}
