using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using NyayaOne.CaseService.Application.Cases.Commands;
using NyayaOne.CaseService.Domain.Entities;
using System.Security.Claims;

namespace NyayaOne.CaseService.Infrastructure.Controllers;

[ApiController]
[Route("api/v1/cases")]
[Authorize]
[EnableRateLimiting("ApiPolicy")]
public class CasesController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<CasesController> _logger;

    public CasesController(IMediator mediator, ILogger<CasesController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    /// <summary>List cases with filtering and pagination</summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResponse<CaseSummaryDto>), 200)]
    public async Task<IActionResult> GetCases(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var tenantId = GetTenantId();
        var query = new GetCasesQuery(tenantId, search, status, priority, page, pageSize);
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    /// <summary>Get case by ID with full details</summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(CaseDetailDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetCase(string id, CancellationToken ct = default)
    {
        var tenantId = GetTenantId();
        var query = new GetCaseByIdQuery(id, tenantId);
        var result = await _mediator.Send(query, ct);
        return result is null ? NotFound() : Ok(result);
    }

    /// <summary>Create a new legal case</summary>
    [HttpPost]
    [ProducesResponseType(typeof(CreateCaseResult), 201)]
    [ProducesResponseType(typeof(ValidationProblemDetails), 400)]
    public async Task<IActionResult> CreateCase(
        [FromBody] CreateCaseRequest request,
        CancellationToken ct = default)
    {
        var tenantId = GetTenantId();
        var userId = GetUserId();

        var command = new CreateCaseCommand(
            TenantId: tenantId,
            Title: request.Title,
            Description: request.Description,
            CaseType: request.CaseType,
            Priority: request.Priority,
            Court: request.Court,
            FilingDate: request.FilingDate,
            Tags: request.Tags ?? [],
            Jurisdictions: request.Jurisdictions ?? [],
            CreatedBy: userId
        );

        var result = await _mediator.Send(command, ct);

        if (!result.Success)
            return BadRequest(new { error = result.Error });

        _logger.LogInformation("Case created: {CaseId} by {UserId} in tenant {TenantId}",
            result.CaseId, userId, tenantId);

        return CreatedAtAction(nameof(GetCase), new { id = result.CaseId }, result);
    }

    /// <summary>Update case status</summary>
    [HttpPatch("{id}/status")]
    [ProducesResponseType(204)]
    [Authorize(Roles = "attorney,tenant_admin")]
    public async Task<IActionResult> UpdateStatus(
        string id,
        [FromBody] UpdateCaseStatusRequest request,
        CancellationToken ct = default)
    {
        var command = new UpdateCaseStatusCommand(id, GetTenantId(), request.Status, GetUserId());
        await _mediator.Send(command, ct);
        return NoContent();
    }

    /// <summary>Schedule a hearing date</summary>
    [HttpPost("{id}/hearings")]
    [ProducesResponseType(201)]
    public async Task<IActionResult> ScheduleHearing(
        string id,
        [FromBody] ScheduleHearingRequest request,
        CancellationToken ct = default)
    {
        var command = new ScheduleHearingCommand(id, GetTenantId(), request.HearingDate,
            request.Court, request.Type, request.Notes, GetUserId());
        var result = await _mediator.Send(command, ct);
        return CreatedAtAction(nameof(GetCase), new { id }, result);
    }

    /// <summary>Get case timeline events</summary>
    [HttpGet("{id}/timeline")]
    [ProducesResponseType(typeof(IEnumerable<TimelineEventDto>), 200)]
    public async Task<IActionResult> GetTimeline(string id, CancellationToken ct = default)
    {
        var query = new GetCaseTimelineQuery(id, GetTenantId());
        var result = await _mediator.Send(query, ct);
        return Ok(result);
    }

    /// <summary>Generate AI summary for case</summary>
    [HttpPost("{id}/ai-summary")]
    [ProducesResponseType(typeof(AISummaryDto), 200)]
    public async Task<IActionResult> GenerateAISummary(string id, CancellationToken ct = default)
    {
        var command = new GenerateCaseAISummaryCommand(id, GetTenantId(), GetUserId());
        var result = await _mediator.Send(command, ct);
        return Ok(result);
    }

    private string GetTenantId() =>
        User.FindFirstValue("tenant_id") ?? throw new UnauthorizedAccessException("Tenant ID missing");

    private string GetUserId() =>
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? throw new UnauthorizedAccessException("User ID missing");
}

// ─── DTOs ─────────────────────────────────────────────────────────────────────

public record CreateCaseRequest(
    string Title,
    string Description,
    CaseType CaseType,
    CasePriority Priority,
    string? Court,
    DateTime FilingDate,
    List<string>? Tags,
    List<string>? Jurisdictions
);

public record UpdateCaseStatusRequest(CaseStatus Status);

public record ScheduleHearingRequest(
    DateTime HearingDate,
    string Court,
    string Type,
    string? Notes
);

public record CaseSummaryDto(
    string Id,
    string CaseNumber,
    string Title,
    CaseStatus Status,
    CasePriority Priority,
    CaseType CaseType,
    string? Court,
    DateTime? NextHearingDate,
    decimal AIRiskScore,
    int EvidenceCount,
    int DocumentsCount,
    List<string> Tags,
    DateTime CreatedAt
);

public record CaseDetailDto(
    string Id,
    string CaseNumber,
    string Title,
    string Description,
    CaseStatus Status,
    CasePriority Priority,
    CaseType CaseType,
    string? Court,
    DateTime FilingDate,
    DateTime? NextHearingDate,
    decimal AIRiskScore,
    List<AttorneyDto> Attorneys,
    List<ClientDto> Clients,
    List<string> Tags,
    List<string> Jurisdictions,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record AttorneyDto(string UserId, string Name, string Role);
public record ClientDto(string Id, string Name, string Email);
public record TimelineEventDto(string Id, string Title, string Description, DateTime Timestamp, string Type);
public record AISummaryDto(string CaseId, string Summary, List<string> KeyIssues, List<string> Recommendations, decimal Confidence);
public record PagedResponse<T>(IEnumerable<T> Data, int Total, int Page, int PageSize, int TotalPages);

// ─── Placeholder Query/Command Records ────────────────────────────────────────
public record GetCasesQuery(string TenantId, string? Search, string? Status, string? Priority, int Page, int PageSize) : IRequest<PagedResponse<CaseSummaryDto>>;
public record GetCaseByIdQuery(string Id, string TenantId) : IRequest<CaseDetailDto?>;
public record UpdateCaseStatusCommand(string CaseId, string TenantId, CaseStatus Status, string UpdatedBy) : IRequest;
public record ScheduleHearingCommand(string CaseId, string TenantId, DateTime HearingDate, string Court, string Type, string? Notes, string CreatedBy) : IRequest<object>;
public record GetCaseTimelineQuery(string CaseId, string TenantId) : IRequest<IEnumerable<TimelineEventDto>>;
public record GenerateCaseAISummaryCommand(string CaseId, string TenantId, string RequestedBy) : IRequest<AISummaryDto>;
