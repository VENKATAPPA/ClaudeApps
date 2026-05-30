using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;

namespace SmartCity.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsService _analytics;
    private readonly IEnvironmentalScoreRepository _scoreRepo;
    private readonly IReportExportService _exportService;

    public AnalyticsController(IAnalyticsService analytics,
        IEnvironmentalScoreRepository scoreRepo,
        IReportExportService exportService)
    {
        _analytics = analytics;
        _scoreRepo = scoreRepo;
        _exportService = exportService;
    }

    /// <summary>Get main dashboard summary metrics</summary>
    [HttpGet("dashboard")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(DashboardSummaryDto), 200)]
    public async Task<IActionResult> GetDashboard(
        [FromQuery] string? zoneId = null, CancellationToken ct = default)
    {
        var summary = await _analytics.GetDashboardSummaryAsync(zoneId, ct);
        return Ok(summary);
    }

    /// <summary>Get trend data for charts</summary>
    [HttpGet("trends")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<TrendDataDto>), 200)]
    public async Task<IActionResult> GetTrends(
        [FromQuery] string metric = "detections",
        [FromQuery] int days = 30,
        [FromQuery] string? wardName = null,
        CancellationToken ct = default)
    {
        var data = await _analytics.GetTrendDataAsync(metric, days, wardName, ct);
        return Ok(data);
    }

    /// <summary>Get environmental score leaderboard</summary>
    [HttpGet("leaderboard")]
    [AllowAnonymous]
    [ProducesResponseType(200)]
    public async Task<IActionResult> GetLeaderboard(
        [FromQuery] int limit = 20, CancellationToken ct = default)
    {
        var scores = await _scoreRepo.GetLeaderboardAsync(limit, ct);
        return Ok(scores);
    }

    /// <summary>Get ward environmental score history</summary>
    [HttpGet("scores/{wardName}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetWardScores(
        string wardName,
        [FromQuery] int months = 6,
        CancellationToken ct = default)
    {
        var trend = await _scoreRepo.GetTrendAsync(wardName, months, ct);
        return Ok(trend);
    }

    /// <summary>Trigger recalculation of environmental scores</summary>
    [HttpPost("scores/recalculate")]
    [Authorize(Roles = "Admin,SuperAdmin")]
    [ProducesResponseType(202)]
    public async Task<IActionResult> RecalculateScores(CancellationToken ct)
    {
        await _analytics.RecalculateEnvironmentalScoresAsync(ct);
        return Accepted(new { Message = "Score recalculation queued." });
    }

    /// <summary>Export issues to Excel</summary>
    [HttpGet("export/excel")]
    [Authorize]
    public async Task<IActionResult> ExportExcel(
        [FromQuery] string? wardName = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken ct = default)
    {
        var filter = new IssueFilterDto(WardName: wardName, From: from, To: to);
        var bytes = await _exportService.ExportIssuesToExcelAsync(filter, ct);
        return File(bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"SmartCity_Issues_{DateTime.UtcNow:yyyyMMdd}.xlsx");
    }

    /// <summary>Export analytics report as PDF</summary>
    [HttpGet("export/pdf")]
    [Authorize]
    public async Task<IActionResult> ExportPdf(
        [FromQuery] string wardName = "All",
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken ct = default)
    {
        var bytes = await _exportService.ExportAnalyticsReportAsync(
            wardName, from ?? DateTime.UtcNow.AddMonths(-1), to ?? DateTime.UtcNow, ct);
        return File(bytes, "application/pdf",
            $"SmartCity_Report_{wardName}_{DateTime.UtcNow:yyyyMMdd}.pdf");
    }
}
