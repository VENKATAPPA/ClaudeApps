using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Domain.Entities;
using SmartCity.Domain.Enums;
using SmartCity.Domain.ValueObjects;

namespace SmartCity.Application.Services;

public class IssueManagementService
{
    private readonly IRoadIssueRepository _roadIssueRepo;
    private readonly IGarbageReportRepository _garbageRepo;
    private readonly IMediaService _mediaService;
    private readonly IAIDetectionService _aiService;
    private readonly INotificationService _notificationService;
    private readonly IGeocodingService _geocodingService;
    private readonly IRealtimeHub _realtimeHub;
    private readonly IAuditLogRepository _auditRepo;
    private readonly ICurrentUserService _currentUser;

    public IssueManagementService(
        IRoadIssueRepository roadIssueRepo,
        IGarbageReportRepository garbageRepo,
        IMediaService mediaService,
        IAIDetectionService aiService,
        INotificationService notificationService,
        IGeocodingService geocodingService,
        IRealtimeHub realtimeHub,
        IAuditLogRepository auditRepo,
        ICurrentUserService currentUser)
    {
        _roadIssueRepo = roadIssueRepo;
        _garbageRepo = garbageRepo;
        _mediaService = mediaService;
        _aiService = aiService;
        _notificationService = notificationService;
        _geocodingService = geocodingService;
        _realtimeHub = realtimeHub;
        _auditRepo = auditRepo;
        _currentUser = currentUser;
    }

    public async Task<RoadIssueDto> SubmitAIDetectionAsync(AISubmitRequest request,
        Stream? imageStream, string? imageFileName, CancellationToken ct = default)
    {
        var location = new GpsLocation(request.Latitude, request.Longitude);

        // Duplicate check
        var isDuplicate = await _aiService.IsDuplicateAsync(
            request.Latitude, request.Longitude, request.Type, 50, ct);

        string? imageUrl = null;
        if (imageStream != null && imageFileName != null)
            imageUrl = await _mediaService.UploadImageAsync(
                imageStream, imageFileName, "smartcity-images", ct);

        var issue = RoadIssue.CreateFromAI(
            request.Type, request.Severity, location,
            request.AiConfidence, request.AiModelVersion,
            imageUrl, _currentUser.UserId!);

        if (isDuplicate)
        {
            var candidates = await _roadIssueRepo.GetDuplicateCandidatesAsync(location, request.Type, 50, ct);
            var original = candidates.FirstOrDefault();
            if (original != null) issue.MarkDuplicate(original.Id.ToString(), _currentUser.UserId!);
        }

        // Reverse geocode
        var address = await _geocodingService.ReverseGeocodeAsync(
            request.Latitude, request.Longitude, ct);
        issue.EnrichAddress(
            address.FormattedAddress ?? "",
            address.Ward ?? "",
            address.District ?? "");

        await _roadIssueRepo.AddAsync(issue, ct);

        var dto = MapToDto(issue);
        await _realtimeHub.BroadcastIssueCreatedAsync(dto);

        if (request.Severity >= IssueSeverity.High)
            await _notificationService.BroadcastAsync(
                "High Severity Issue Detected",
                $"{request.Type} detected at {address.FormattedAddress}",
                address.Ward, ct);

        await _auditRepo.AddAsync(AuditLog.Create(
            "IssueCreated", "RoadIssue", issue.Id.ToString(),
            _currentUser.UserId, _currentUser.Email), ct);

        return dto;
    }

    public async Task<RoadIssueDto> AssignIssueAsync(Guid issueId,
        AssignIssueRequest request, CancellationToken ct = default)
    {
        var issue = await _roadIssueRepo.GetByIdAsync(issueId, ct)
            ?? throw new KeyNotFoundException($"Issue {issueId} not found.");

        issue.Assign(request.AssignedToUserId, request.Department,
            request.DueDate, _currentUser.UserId!);

        await _roadIssueRepo.UpdateAsync(issue, ct);

        await _notificationService.SendPushAsync(
            request.AssignedToUserId,
            "Issue Assigned",
            $"You have been assigned: {issue.Title}",
            new Dictionary<string, string> { ["issueId"] = issueId.ToString() },
            ct);

        var dto = MapToDto(issue);
        await _realtimeHub.BroadcastIssueUpdatedAsync(dto);
        return dto;
    }

    public async Task<RoadIssueDto> ResolveIssueAsync(Guid issueId,
        ResolveIssueRequest request, CancellationToken ct = default)
    {
        var issue = await _roadIssueRepo.GetByIdAsync(issueId, ct)
            ?? throw new KeyNotFoundException($"Issue {issueId} not found.");

        issue.Resolve(request.ResolutionNotes, _currentUser.UserId!);
        await _roadIssueRepo.UpdateAsync(issue, ct);

        var dto = MapToDto(issue);
        await _realtimeHub.BroadcastIssueUpdatedAsync(dto);
        return dto;
    }

    public async Task<PagedResult<RoadIssueDto>> GetPagedAsync(
        IssueFilterDto filter, CancellationToken ct = default)
    {
        var (items, total) = await _roadIssueRepo.GetPagedAsync(
            filter.Page, filter.PageSize,
            filter.Type, filter.Severity, filter.Status,
            filter.WardName, filter.From, filter.To, ct);

        return new PagedResult<RoadIssueDto>(
            items.Select(MapToDto), total, filter.Page, filter.PageSize);
    }

    private static RoadIssueDto MapToDto(RoadIssue i) => new(
        i.Id, i.Title, i.Description,
        i.Type.ToString(), i.Severity.ToString(), i.Status.ToString(),
        i.Location.Latitude, i.Location.Longitude,
        i.Address, i.WardName, i.AiConfidenceScore, i.IsAiDetected,
        i.IsDuplicate, i.UpvoteCount,
        i.ImageUrl, i.ThumbnailUrl,
        i.ReportedByUserId, i.AssignedToUserId, i.AssignedDepartment,
        i.DueDate, i.ResolvedAt, i.CreatedAt);
}
