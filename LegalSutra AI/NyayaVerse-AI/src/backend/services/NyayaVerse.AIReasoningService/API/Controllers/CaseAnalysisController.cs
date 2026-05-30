using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaVerse.AIReasoningService.Application.Services;
using NyayaVerse.AIReasoningService.Domain.Entities;
using System.Security.Claims;

namespace NyayaVerse.AIReasoningService.API.Controllers;

[ApiController]
[Route("api/v1/case-analysis")]
[Authorize]
[Produces("application/json")]
public class CaseAnalysisController(ICaseAnalysisEngine engine, ILogger<CaseAnalysisController> logger) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? Guid.Empty.ToString());

    /// <summary>Perform comprehensive AI case analysis</summary>
    [HttpPost("analyze")]
    [ProducesResponseType(typeof(CaseAnalysisResult), 200)]
    [RequestSizeLimit(50_000_000)]
    public async Task<IActionResult> AnalyzeCase([FromBody] AnalyzeCaseRequest request, CancellationToken ct)
    {
        logger.LogInformation("Case analysis requested by user {UserId}", UserId);
        var result = await engine.AnalyzeCaseAsync(request with { UserId = UserId }, ct);
        return Ok(result);
    }

    /// <summary>Summarize a judgment with AI</summary>
    [HttpPost("summarize-judgment")]
    [ProducesResponseType(typeof(JudgmentSummary), 200)]
    public async Task<IActionResult> SummarizeJudgment([FromBody] SummarizeRequest request, CancellationToken ct)
    {
        var summary = await engine.SummarizeJudgmentAsync(request.JudgmentText, ct);
        return Ok(summary);
    }

    /// <summary>Find similar precedents for a case description</summary>
    [HttpPost("precedents")]
    [ProducesResponseType(typeof(PrecedentReport), 200)]
    public async Task<IActionResult> FindPrecedents([FromBody] PrecedentRequest request, CancellationToken ct)
    {
        var report = await engine.FindSimilarPrecedentsAsync(request.CaseDescription, request.CaseType, ct);
        return Ok(report);
    }
}

public record SummarizeRequest(string JudgmentText);
public record PrecedentRequest(string CaseDescription, CaseType CaseType);
