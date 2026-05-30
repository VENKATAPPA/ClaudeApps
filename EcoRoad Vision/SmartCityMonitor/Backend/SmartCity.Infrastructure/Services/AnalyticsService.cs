using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;

namespace SmartCity.Infrastructure.Services;

public class AnalyticsService : IAnalyticsService
{
    private readonly string _conn;

    public AnalyticsService(IConfiguration config)
    {
        _conn = config.GetConnectionString("DefaultConnection")!;
    }

    public async Task<DashboardSummaryDto> GetDashboardAsync()
    {
        await using var db = new SqlConnection(_conn);

        using var multi = await db.QueryMultipleAsync("sp_GetDashboardSummary", commandType: System.Data.CommandType.StoredProcedure);

        var totals   = await multi.ReadFirstOrDefaultAsync<dynamic>();
        var byType   = (await multi.ReadAsync<dynamic>()).ToList();
        var bySev    = (await multi.ReadAsync<dynamic>()).ToList();
        var weekly   = (await multi.ReadAsync<dynamic>()).ToList();

        return new DashboardSummaryDto(
            TotalIssues:          (int)(totals?.TotalIssues ?? 0),
            ResolvedIssues:       (int)(totals?.ResolvedIssues ?? 0),
            PendingIssues:        (int)(totals?.PendingIssues ?? 0),
            CriticalOpen:         (int)(totals?.CriticalOpen ?? 0),
            TodayDetections:      (int)(totals?.TodayDetections ?? 0),
            EnvironmentalScore:   (double)(totals?.EnvironmentalScore ?? 0),
            TopIssueTypes:        byType.Select(r => new IssueTypeStat((string)r.IssueType, (int)r.Count)).ToList(),
            SeverityDistribution: bySev.Select(r => new SeverityStat((string)r.Severity, (int)r.Count)).ToList(),
            WeeklyTrend:          weekly.Select(r => new WeeklyPoint((string)r.WeekLabel, (int)r.Count)).ToList()
        );
    }

    public async Task<List<WeeklyPoint>> GetTrendAsync(int months, Guid? wardId)
    {
        await using var db = new SqlConnection(_conn);

        var sql = """
            SELECT FORMAT(DATETRUNC(month, CreatedAt), 'MMM yyyy') AS Label,
                   COUNT(*) AS Count
            FROM   RoadIssues
            WHERE  CreatedAt >= DATEADD(month, -@months, GETUTCDATE())
              AND  IsDeleted = 0
              AND  (@wardId IS NULL OR WardId = @wardId)
            GROUP BY DATETRUNC(month, CreatedAt)
            ORDER BY DATETRUNC(month, CreatedAt)
            """;

        var rows = await db.QueryAsync<dynamic>(sql, new { months, wardId });
        return rows.Select(r => new WeeklyPoint((string)r.Label, (int)r.Count)).ToList();
    }

    public async Task<List<LeaderboardEntry>> GetLeaderboardAsync(int limit)
    {
        await using var db = new SqlConnection(_conn);

        var sql = """
            SELECT TOP (@limit)
                   Id, FullName, ContributionScore, Role
            FROM   Users
            WHERE  Status = 1 AND IsDeleted = 0
            ORDER BY ContributionScore DESC
            """;

        var rows = await db.QueryAsync<dynamic>(sql, new { limit });
        return rows.Select((r, i) => new LeaderboardEntry(
            Rank: i + 1,
            UserId: (Guid)r.Id,
            FullName: (string)r.FullName,
            Score: (int)r.ContributionScore,
            Role: (string)r.Role
        )).ToList();
    }

    public async Task<List<WardScoreDto>> GetWardScoresAsync()
    {
        await using var db = new SqlConnection(_conn);

        var sql = """
            SELECT z.Id AS ZoneId, z.ZoneName,
                   es.OverallScore, es.RoadQualityScore,
                   es.CleanlinessScore, es.GreenCoverScore,
                   es.InfrastructureScore, es.ScoreDate
            FROM   EnvironmentalScores es
            JOIN   MunicipalZones z ON z.Id = es.ZoneId
            WHERE  es.ScoreDate = (
                SELECT MAX(es2.ScoreDate)
                FROM   EnvironmentalScores es2
                WHERE  es2.ZoneId = es.ZoneId
            )
            ORDER BY es.OverallScore DESC
            """;

        var rows = await db.QueryAsync<dynamic>(sql);
        return rows.Select(r => new WardScoreDto(
            ZoneId:             (Guid)r.ZoneId,
            ZoneName:           (string)r.ZoneName,
            OverallScore:       (double)r.OverallScore,
            RoadQualityScore:   (double)r.RoadQualityScore,
            CleanlinessScore:   (double)r.CleanlinessScore,
            GreenCoverScore:    (double)r.GreenCoverScore,
            InfrastructureScore:(double)r.InfrastructureScore,
            ScoreDate:          (DateTime)r.ScoreDate
        )).ToList();
    }

    public async Task RecalculateAllScoresAsync()
    {
        await using var db = new SqlConnection(_conn);

        // Pull all active wards
        var zones = await db.QueryAsync<dynamic>(
            "SELECT Id FROM MunicipalZones WHERE IsActive = 1");

        foreach (var zone in zones)
        {
            Guid zoneId = zone.Id;

            var metrics = await db.QueryFirstOrDefaultAsync<dynamic>("""
                SELECT
                    AVG(CASE WHEN ri.IsDeleted = 0
                             THEN 100.0 - (CAST(ri.Severity AS INT) * 20) END) AS RoadQuality,
                    AVG(CASE WHEN gr.IsDeleted = 0
                             THEN 100.0 - (CAST(gr.Severity AS INT) * 20) END) AS Cleanliness,
                    AVG(CASE WHEN td.IsDeleted = 0 THEN CAST(td.HealthScore AS FLOAT) END) AS GreenCover,
                    80.0 AS Infrastructure
                FROM MunicipalZones z
                LEFT JOIN RoadIssues ri  ON ri.WardId = z.Id AND ri.Status <> 4
                LEFT JOIN GarbageReports gr ON gr.WardId = z.Id AND gr.Status <> 4
                LEFT JOIN TreeDetections td ON td.WardId = z.Id
                WHERE z.Id = @zoneId
                """, new { zoneId });

            double road   = metrics?.RoadQuality   ?? 70;
            double clean  = metrics?.Cleanliness   ?? 70;
            double green  = metrics?.GreenCover     ?? 70;
            double infra  = metrics?.Infrastructure ?? 80;

            double overall = (road * 0.35) + (clean * 0.30) + (green * 0.20) + (infra * 0.15);

            await db.ExecuteAsync("""
                INSERT INTO EnvironmentalScores
                    (Id, ZoneId, OverallScore, RoadQualityScore, CleanlinessScore,
                     GreenCoverScore, InfrastructureScore, ScoreDate, CreatedAt, UpdatedAt)
                VALUES
                    (NEWID(), @zoneId, @overall, @road, @clean, @green, @infra,
                     CAST(GETUTCDATE() AS DATE), GETUTCDATE(), GETUTCDATE())
                """, new { zoneId, overall, road, clean, green, infra });
        }
    }
}
