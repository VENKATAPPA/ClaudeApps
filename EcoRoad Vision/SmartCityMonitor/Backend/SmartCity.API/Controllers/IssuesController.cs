using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Application.Services;

namespace SmartCity.API.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
[EnableRateLimiting("api")]
public class IssuesController : ControllerBase
{
    private readonly IssueManagementService _issueService;
    private readonly IRoadIssueRepository _repo;
    private readonly IAnalyticsService _analytics;

    public IssuesController(IssueManagementService issueService,
        IRoadIssueRepository repo, IAnalyticsService analytics)
    {
        _issueService = issueService;
        _repo = repo;
        _analytics = analytics;
    }

    /// <summary>Get paginated list of road issues with filters</summary>
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(PagedResult<RoadIssueDto>), 200)]
    public async Task<IActionResult> GetIssues(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? type = null,
        [FromQuery] string? severity = null,
        [FromQuery] string? status = null,
        [FromQuery] string? wardName = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        CancellationToken ct = default)
    {
        var filter = new IssueFilterDto(
            type != null ? Enum.Parse<Domain.Enums.IssueType>(type, true) : null,
            severity != null ? Enum.Parse<Domain.Enums.IssueSeverity>(severity, true) : null,
            status != null ? Enum.Parse<Domain.Enums.IssueStatus>(status, true) : null,
            wardName, from, to, page, Math.Min(pageSize, 100));

        var result = await _issueService.GetPagedAsync(filter, ct);
        return Ok(result);
    }

    /// <summary>Get single issue by ID</summary>
    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(RoadIssueDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var issue = await _repo.GetByIdAsync(id, ct);
        if (issue == null) return NotFound();
        return Ok(MapToDto(issue));
    }

    /// <summary>Get issues near a GPS location</summary>
    [HttpGet("nearby")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<RoadIssueDto>), 200)]
    public async Task<IActionResult> GetNearby(
        [FromQuery] double lat, [FromQuery] double lon,
        [FromQuery] double radiusMeters = 500,
        [FromQuery] int limit = 20,
        CancellationToken ct = default)
    {
        var location = new Domain.ValueObjects.GpsLocation(lat, lon);
        var issues = await _repo.GetNearbyAsync(location, radiusMeters, limit, ct);
        return Ok(issues.Select(MapToDto));
    }

    /// <summary>Submit AI-detected road issue</summary>
    [HttpPost("ai-submit")]
    [ProducesResponseType(typeof(RoadIssueDto), 201)]
    public async Task<IActionResult> SubmitAIDetection(
        [FromForm] AISubmitRequest request,
        IFormFile? image,
        CancellationToken ct)
    {
        Stream? imageStream = null;
        string? imageName = null;
        if (image != null) { imageStream = image.OpenReadStream(); imageName = image.FileName; }

        var result = await _issueService.SubmitAIDetectionAsync(request, imageStream, imageName, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    /// <summary>Create manual road issue report</summary>
    [HttpPost]
    [ProducesResponseType(typeof(RoadIssueDto), 201)]
    public async Task<IActionResult> CreateIssue(
        [FromForm] CreateRoadIssueRequest request,
        IFormFile? image,
        CancellationToken ct)
    {
        Stream? imageStream = null;
        string? imageName = null;
        if (image != null) { imageStream = image.OpenReadStream(); imageName = image.FileName; }

        var aiRequest = new AISubmitRequest(request.Type, request.Severity,
            request.Latitude, request.Longitude, 1.0, "manual", null);
        var result = await _issueService.SubmitAIDetectionAsync(aiRequest, imageStream, imageName, ct);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    /// <summary>Assign issue to a worker</summary>
    [HttpPut("{id:guid}/assign")]
    [Authorize(Roles = "MunicipalOfficer,Supervisor,Admin,SuperAdmin")]
    [ProducesResponseType(typeof(RoadIssueDto), 200)]
    public async Task<IActionResult> AssignIssue(
        Guid id, [FromBody] AssignIssueRequest request, CancellationToken ct)
    {
        var result = await _issueService.AssignIssueAsync(id, request, ct);
        return Ok(result);
    }

    /// <summary>Resolve a road issue</summary>
    [HttpPut("{id:guid}/resolve")]
    [Authorize(Roles = "FieldWorker,MunicipalOfficer,Supervisor,Admin,SuperAdmin")]
    [ProducesResponseType(typeof(RoadIssueDto), 200)]
    public async Task<IActionResult> ResolveIssue(
        Guid id, [FromBody] ResolveIssueRequest request, CancellationToken ct)
    {
        var result = await _issueService.ResolveIssueAsync(id, request, ct);
        return Ok(result);
    }

    /// <summary>Upvote an issue</summary>
    [HttpPost("{id:guid}/upvote")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> UpvoteIssue(Guid id, CancellationToken ct)
    {
        var issue = await _repo.GetByIdAsync(id, ct);
        if (issue == null) return NotFound();
        issue.Upvote();
        await _repo.UpdateAsync(issue, ct);
        return NoContent();
    }

    /// <summary>Get heatmap data for map visualization</summary>
    [HttpGet("heatmap")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<HeatmapPointDto>), 200)]
    public async Task<IActionResult> GetHeatmap(
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] string? type = null,
        CancellationToken ct = default)
    {
        var data = await _analytics.GetHeatmapDataAsync(
            from ?? DateTime.UtcNow.AddMonths(-1),
            to ?? DateTime.UtcNow, type, ct);
        return Ok(data);
    }

    private static RoadIssueDto MapToDto(Domain.Entities.RoadIssue i) => new(
        i.Id, i.Title, i.Description, i.Type.ToString(), i.Severity.ToString(),
        i.Status.ToString(), i.Location.Latitude, i.Location.Longitude,
        i.Address, i.WardName, i.AiConfidenceScore, i.IsAiDetected, i.IsDuplicate,
        i.UpvoteCount, i.ImageUrl, i.ThumbnailUrl, i.ReportedByUserId,
        i.AssignedToUserId, i.AssignedDepartment, i.DueDate, i.ResolvedAt, i.CreatedAt);
}
