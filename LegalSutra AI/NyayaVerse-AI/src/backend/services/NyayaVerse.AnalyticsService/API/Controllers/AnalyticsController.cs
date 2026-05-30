using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NyayaVerse.AnalyticsService.Infrastructure.Data;

namespace NyayaVerse.AnalyticsService.API.Controllers;

[ApiController]
[Route("api/v1/analytics")]
[Authorize]
[Produces("application/json")]
public class AnalyticsController(AnalyticsDbContext db) : ControllerBase
{
    /// <summary>Get platform-wide dashboard metrics</summary>
    [HttpGet("dashboard")]
    [Authorize(Roles = "SystemAdmin,Judge,GovernmentOfficial")]
    public async Task<IActionResult> GetDashboard(CancellationToken ct)
    {
        var today = DateTime.UtcNow.Date;
        var weekAgo = today.AddDays(-7);
        var monthAgo = today.AddMonths(-1);

        var metrics = new
        {
            totalUsers = await db.UserMetrics.CountAsync(ct),
            activeUsersToday = await db.UserMetrics.CountAsync(u => u.LastActiveAt >= today, ct),
            totalAIChats = await db.AIChatMetrics.CountAsync(ct),
            chatsThisWeek = await db.AIChatMetrics.CountAsync(c => c.CreatedAt >= weekAgo, ct),
            totalCaseAnalyses = await db.CaseAnalysisMetrics.CountAsync(ct),
            documentsProcessed = await db.DocumentMetrics.CountAsync(ct),
            totalSearches = await db.SearchMetrics.CountAsync(ct),
            searchesThisMonth = await db.SearchMetrics.CountAsync(s => s.CreatedAt >= monthAgo, ct),
            avgResponseTimeMs = await db.AIChatMetrics.AverageAsync(c => (double?)c.LatencyMs, ct) ?? 0,
            aiConfidenceAvg = await db.CaseAnalysisMetrics.AverageAsync(c => (double?)c.ConfidenceScore, ct) ?? 0,
        };

        return Ok(metrics);
    }

    /// <summary>Get court backlog statistics</summary>
    [HttpGet("court-backlog")]
    public async Task<IActionResult> GetCourtBacklog([FromQuery] string? state, CancellationToken ct)
    {
        var query = db.CourtMetrics.AsQueryable();
        if (!string.IsNullOrEmpty(state))
            query = query.Where(c => c.State == state);

        var backlog = await query
            .GroupBy(c => c.CourtType)
            .Select(g => new
            {
                courtType = g.Key,
                totalCases = g.Sum(c => c.TotalPendingCases),
                avgPendingYears = g.Average(c => (double)c.AvgPendingDays / 365),
                courts = g.Count()
            })
            .ToListAsync(ct);

        return Ok(backlog);
    }

    /// <summary>Get case trend analysis by category and time period</summary>
    [HttpGet("case-trends")]
    public async Task<IActionResult> GetCaseTrends(
        [FromQuery] string period = "monthly",
        [FromQuery] int months = 12,
        CancellationToken ct = default)
    {
        var from = DateTime.UtcNow.AddMonths(-months);
        var trends = await db.CaseAnalysisMetrics
            .Where(c => c.CreatedAt >= from)
            .GroupBy(c => new { c.CaseType, Month = c.CreatedAt.Month, Year = c.CreatedAt.Year })
            .Select(g => new
            {
                caseType = g.Key.CaseType,
                month = g.Key.Month,
                year = g.Key.Year,
                count = g.Count(),
                avgWinProbability = g.Average(c => (double?)c.WinningProbability)
            })
            .OrderBy(t => t.year).ThenBy(t => t.month)
            .ToListAsync(ct);

        return Ok(trends);
    }

    /// <summary>Get AI usage metrics and performance stats</summary>
    [HttpGet("ai-metrics")]
    [Authorize(Roles = "SystemAdmin")]
    public async Task<IActionResult> GetAIMetrics(CancellationToken ct)
    {
        var last30Days = DateTime.UtcNow.AddDays(-30);
        var chatMetrics = await db.AIChatMetrics
            .Where(c => c.CreatedAt >= last30Days)
            .GroupBy(c => c.MessageCategory)
            .Select(g => new
            {
                category = g.Key,
                count = g.Count(),
                avgLatencyMs = g.Average(c => (double)c.LatencyMs),
                avgTokens = g.Average(c => (double)c.TokenCount)
            })
            .ToListAsync(ct);

        return Ok(new { chatMetrics, period = "last_30_days" });
    }

    /// <summary>Get legal heatmap data (cases by region)</summary>
    [HttpGet("legal-heatmap")]
    public async Task<IActionResult> GetLegalHeatmap(CancellationToken ct)
    {
        var heatmap = await db.CaseAnalysisMetrics
            .GroupBy(c => c.State)
            .Select(g => new
            {
                state = g.Key,
                totalCases = g.Count(),
                avgRiskScore = g.Average(c => (double?)c.RiskScore),
                caseTypes = g.GroupBy(c => c.CaseType).Select(cg => new { type = cg.Key, count = cg.Count() })
            })
            .ToListAsync(ct);

        return Ok(heatmap);
    }

    /// <summary>Get judge performance analytics</summary>
    [HttpGet("judge-analytics")]
    [Authorize(Roles = "SystemAdmin,GovernmentOfficial")]
    public async Task<IActionResult> GetJudgeAnalytics([FromQuery] string? courtId, CancellationToken ct)
    {
        var query = db.JudgeMetrics.AsQueryable();
        if (!string.IsNullOrEmpty(courtId))
            query = query.Where(j => j.CourtId == courtId);

        var analytics = await query
            .Select(j => new
            {
                j.JudgeId,
                j.JudgeName,
                j.CourtId,
                j.TotalCasesDisposed,
                j.AvgDisposalDays,
                j.PendingCases,
                j.DisposalRate
            })
            .OrderByDescending(j => j.DisposalRate)
            .Take(50)
            .ToListAsync(ct);

        return Ok(analytics);
    }
}
