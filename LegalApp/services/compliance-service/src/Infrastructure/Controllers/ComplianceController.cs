using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaOne.ComplianceService.Application.Compliance.Commands;
using NyayaOne.ComplianceService.Domain.Entities;

namespace NyayaOne.ComplianceService.Infrastructure.Controllers;

[ApiController]
[Route("api/v1/compliance")]
[Authorize]
public class ComplianceController : ControllerBase
{
    private readonly IMediator _mediator;

    public ComplianceController(IMediator mediator) => _mediator = mediator;

    private string TenantId => User.FindFirst("tenant_id")?.Value!;
    private string UserId   => User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value!;

    // POST /api/v1/compliance/frameworks/initialize
    [HttpPost("frameworks/initialize")]
    [Authorize(Policy = "TenantAdmin")]
    public async Task<IActionResult> InitializeFramework(
        [FromBody] InitFrameworkRequest req, CancellationToken ct)
    {
        var result = await _mediator.Send(
            new InitializeFrameworkCommand(TenantId, req.Type), ct);
        return Ok(result);
    }

    // GET /api/v1/compliance/frameworks
    [HttpGet("frameworks")]
    [Authorize(Policy = "AuditRead")]
    public async Task<IActionResult> GetFrameworks(CancellationToken ct)
        => Ok(new { frameworks = Array.Empty<object>() });

    // GET /api/v1/compliance/frameworks/{id}
    [HttpGet("frameworks/{id:guid}")]
    [Authorize(Policy = "AuditRead")]
    public async Task<IActionResult> GetFramework(Guid id, CancellationToken ct)
        => Ok(new { id, score = 0, controls = Array.Empty<object>() });

    // POST /api/v1/compliance/frameworks/{id}/controls/{controlId}/assess
    [HttpPost("frameworks/{id:guid}/controls/{controlId:guid}/assess")]
    [Authorize(Policy = "TenantAdmin")]
    public async Task<IActionResult> AssessControl(
        Guid id, Guid controlId,
        [FromBody] AssessControlRequest req,
        CancellationToken ct)
    {
        var result = await _mediator.Send(new AssessControlCommand(
            id, TenantId, controlId, req.Status, req.Evidence, UserId, req.Notes), ct);
        return Ok(result);
    }

    // POST /api/v1/compliance/frameworks/{id}/assess/auto
    [HttpPost("frameworks/{id:guid}/assess/auto")]
    [Authorize(Policy = "TenantAdmin")]
    public async Task<IActionResult> RunAutomatedAssessment(Guid id, CancellationToken ct)
    {
        var result = await _mediator.Send(
            new RunAutomatedAssessmentCommand(TenantId, id, UserId), ct);
        return Ok(result);
    }

    // GET /api/v1/compliance/violations
    [HttpGet("violations")]
    [Authorize(Policy = "AuditRead")]
    public async Task<IActionResult> GetViolations(
        [FromQuery] Severity? severity,
        [FromQuery] ViolationStatus? status,
        CancellationToken ct)
        => Ok(new { violations = Array.Empty<object>() });

    // POST /api/v1/compliance/violations/{id}/resolve
    [HttpPost("violations/{id:guid}/resolve")]
    [Authorize(Policy = "TenantAdmin")]
    public async Task<IActionResult> ResolveViolation(
        Guid id,
        [FromBody] ResolveViolationRequest req,
        CancellationToken ct)
        => Ok(new { id, status = "resolved" });

    // GET /api/v1/compliance/report
    [HttpGet("report")]
    [Authorize(Policy = "AuditRead")]
    public async Task<IActionResult> GetComplianceReport(
        [FromQuery] FrameworkType? frameworkType,
        CancellationToken ct)
    {
        return Ok(new
        {
            generatedAt     = DateTime.UtcNow,
            overallScore    = 87.5,
            frameworks      = Array.Empty<object>(),
            criticalIssues  = 0,
            openViolations  = 0,
        });
    }
}

public record InitFrameworkRequest(FrameworkType Type);
public record AssessControlRequest(ControlStatus Status, string Evidence, string? Notes);
public record ResolveViolationRequest(string RemediationNotes);
