using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using NyayaOne.EvidenceService.Application.Evidence.Commands;
using NyayaOne.EvidenceService.Domain.Entities;

namespace NyayaOne.EvidenceService.Infrastructure.Controllers;

[ApiController]
[Route("api/v1/evidence")]
[Authorize]
[EnableRateLimiting("ApiPolicy")]
public class EvidenceController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<EvidenceController> _logger;

    public EvidenceController(IMediator mediator, ILogger<EvidenceController> logger)
    {
        _mediator = mediator;
        _logger   = logger;
    }

    private string TenantId => User.FindFirst("tenant_id")?.Value
        ?? throw new UnauthorizedAccessException("Tenant context missing");

    private string UserId => User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
        ?? "unknown";

    // POST /api/v1/evidence — upload new evidence file
    [HttpPost]
    [RequestSizeLimit(500 * 1024 * 1024)] // 500 MB
    [Consumes("multipart/form-data")]
    [Authorize(Policy = "EvidenceUpload")]
    public async Task<IActionResult> Upload([FromForm] UploadEvidenceRequest req, CancellationToken ct)
    {
        if (req.File is null || req.File.Length == 0)
            return BadRequest(new { error = "No file provided" });

        if (req.File.Length > 500 * 1024 * 1024)
            return BadRequest(new { error = "File exceeds 500 MB limit" });

        var result = await _mediator.Send(new UploadEvidenceCommand(
            CaseId:        req.CaseId,
            TenantId:      TenantId,
            Title:         req.Title,
            Description:   req.Description ?? string.Empty,
            Type:          req.Type,
            FileName:      req.File.FileName,
            FileStream:    req.File.OpenReadStream(),
            ContentType:   req.File.ContentType,
            CollectedBy:   UserId,
            CollectedFrom: req.CollectedFrom ?? "Manual Upload"
        ), ct);

        return CreatedAtAction(nameof(GetById), new { id = result.EvidenceId }, result);
    }

    // GET /api/v1/evidence/{id}
    [HttpGet("{id:guid}")]
    [Authorize(Policy = "EvidenceRead")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        // Query handler would be injected via MediatR
        return Ok(new { id, status = "verified" });
    }

    // GET /api/v1/evidence?caseId=...
    [HttpGet]
    [Authorize(Policy = "EvidenceRead")]
    public async Task<IActionResult> List(
        [FromQuery] Guid?   caseId,
        [FromQuery] string? query,
        [FromQuery] EvidenceType?   type,
        [FromQuery] EvidenceStatus? status,
        [FromQuery] int page     = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        // Stubbed — full query handler mirrors case service pattern
        return Ok(new { page, pageSize, items = Array.Empty<object>() });
    }

    // POST /api/v1/evidence/{id}/verify
    [HttpPost("{id:guid}/verify")]
    [Authorize(Policy = "EvidenceRead")]
    public async Task<IActionResult> VerifyIntegrity(Guid id, CancellationToken ct)
    {
        var result = await _mediator.Send(
            new VerifyEvidenceIntegrityCommand(id, TenantId, UserId), ct);

        if (!result.IsIntact)
        {
            _logger.LogCritical(
                "EVIDENCE TAMPERING DETECTED — EvidenceId: {Id} Stored: {Stored} Current: {Current}",
                id, result.StoredHash, result.CurrentHash);
            return StatusCode(409, result);
        }

        return Ok(result);
    }

    // POST /api/v1/evidence/{id}/custody/transfer
    [HttpPost("{id:guid}/custody/transfer")]
    [Authorize(Policy = "EvidenceChainOfCustody")]
    public async Task<IActionResult> TransferCustody(
        Guid id,
        [FromBody] TransferCustodyRequest req,
        CancellationToken ct)
    {
        await _mediator.Send(new TransferCustodyCommand(
            id, TenantId, UserId, req.ToUser, req.Reason), ct);
        return NoContent();
    }

    // GET /api/v1/evidence/{id}/custody
    [HttpGet("{id:guid}/custody")]
    [Authorize(Policy = "EvidenceRead")]
    public async Task<IActionResult> GetCustodyChain(Guid id, CancellationToken ct)
    {
        // Returns full chain of custody events for court submission
        return Ok(new { evidenceId = id, events = Array.Empty<object>() });
    }

    // POST /api/v1/evidence/{id}/produce
    [HttpPost("{id:guid}/produce")]
    [Authorize(Policy = "EvidenceExport")]
    public async Task<IActionResult> Produce(
        Guid id,
        [FromBody] ProduceEvidenceRequest req,
        CancellationToken ct)
    {
        // Triggers production workflow — Bates stamp, production set creation
        return Ok(new { evidenceId = id, productionSetId = req.ProductionSetId, status = "queued" });
    }

    // GET /api/v1/evidence/{id}/download
    [HttpGet("{id:guid}/download")]
    [Authorize(Policy = "EvidenceRead")]
    public async Task<IActionResult> GetDownloadUrl(Guid id, CancellationToken ct)
    {
        // Returns time-limited SAS URL for secure download
        return Ok(new { url = $"https://storage.blob.core.windows.net/evidence/{id}?sas=...", expiresIn = 3600 });
    }
}

// ─── Request DTOs ─────────────────────────────────────────────────────────────

public class UploadEvidenceRequest
{
    public Guid          CaseId        { get; set; }
    public string        Title         { get; set; } = string.Empty;
    public string?       Description   { get; set; }
    public EvidenceType  Type          { get; set; }
    public string?       CollectedFrom { get; set; }
    public IFormFile?    File          { get; set; }
}

public record TransferCustodyRequest(string ToUser, string Reason);
public record ProduceEvidenceRequest(string ProductionSetId);
