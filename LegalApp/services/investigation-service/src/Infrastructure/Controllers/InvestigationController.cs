using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaOne.InvestigationService.Application.Investigations.Commands;
using NyayaOne.InvestigationService.Domain.Entities;

namespace NyayaOne.InvestigationService.Infrastructure.Controllers;

[ApiController]
[Route("api/v1/investigations")]
[Authorize]
public class InvestigationController : ControllerBase
{
    private readonly IMediator _mediator;

    public InvestigationController(IMediator mediator) => _mediator = mediator;

    private string TenantId => User.FindFirst("tenant_id")?.Value!;
    private string UserId   => User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value!;

    // POST /api/v1/investigations
    [HttpPost]
    [Authorize(Policy = "InvestigationCreate")]
    public async Task<IActionResult> Create(
        [FromBody] CreateInvestigationRequest req, CancellationToken ct)
    {
        var result = await _mediator.Send(
            new CreateInvestigationCommand(req.CaseId, TenantId, req.Title, req.Objective, UserId), ct);
        return CreatedAtAction(nameof(GetById), new { id = result.InvestigationId }, result);
    }

    // GET /api/v1/investigations/{id}
    [HttpGet("{id:guid}")]
    [Authorize(Policy = "InvestigationRead")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => Ok(new { id, status = "active" });

    // POST /api/v1/investigations/{id}/subjects
    [HttpPost("{id:guid}/subjects")]
    [Authorize(Policy = "InvestigationCreate")]
    public async Task<IActionResult> AddSubject(
        Guid id,
        [FromBody] AddSubjectRequest req,
        CancellationToken ct)
    {
        var result = await _mediator.Send(new AddSubjectCommand(
            id, TenantId, req.Name, req.Type, req.Risk, req.IdentifierId, UserId), ct);
        return Ok(result);
    }

    // POST /api/v1/investigations/{id}/relationships
    [HttpPost("{id:guid}/relationships")]
    [Authorize(Policy = "InvestigationCreate")]
    public async Task<IActionResult> LinkEntities(
        Guid id,
        [FromBody] LinkEntitiesRequest req,
        CancellationToken ct)
    {
        await _mediator.Send(new LinkEntitiesCommand(
            id, TenantId, req.SourceId, req.TargetId,
            req.RelationshipType, req.Description, req.Confidence), ct);
        return NoContent();
    }

    // POST /api/v1/investigations/{id}/analyze
    [HttpPost("{id:guid}/analyze")]
    [Authorize(Policy = "InvestigationAnalyze")]
    public async Task<IActionResult> Analyze(
        Guid id,
        [FromBody] AnalyzeRequest req,
        CancellationToken ct)
    {
        var result = await _mediator.Send(
            new AnalyzeGraphQuery(id, TenantId, req.AnalysisType), ct);
        return Ok(result);
    }

    // GET /api/v1/investigations/{id}/graph
    [HttpGet("{id:guid}/graph")]
    [Authorize(Policy = "InvestigationRead")]
    public async Task<IActionResult> GetGraph(Guid id, CancellationToken ct)
        => Ok(new { nodes = Array.Empty<object>(), edges = Array.Empty<object>() });

    // GET /api/v1/investigations/{id}/timeline
    [HttpGet("{id:guid}/timeline")]
    [Authorize(Policy = "InvestigationRead")]
    public async Task<IActionResult> GetTimeline(Guid id, CancellationToken ct)
        => Ok(new { events = Array.Empty<object>() });
}

// ─── Request DTOs ─────────────────────────────────────────────────────────────

public record CreateInvestigationRequest(Guid CaseId, string Title, string Objective);
public record AddSubjectRequest(string Name, string Type, SubjectRisk Risk, string? IdentifierId);
public record LinkEntitiesRequest(
    Guid SourceId, Guid TargetId,
    RelationshipType RelationshipType, string Description,
    double Confidence = 1.0);
public record AnalyzeRequest(string AnalysisType);
