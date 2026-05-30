using SmartCity.Domain.Enums;

namespace SmartCity.Application.DTOs;

public record RoadIssueDto(
    Guid Id,
    string Title,
    string? Description,
    string Type,
    string Severity,
    string Status,
    double Latitude,
    double Longitude,
    string? Address,
    string? WardName,
    double AiConfidenceScore,
    bool IsAiDetected,
    bool IsDuplicate,
    int UpvoteCount,
    string? ImageUrl,
    string? ThumbnailUrl,
    string? ReportedByUserId,
    string? AssignedToUserId,
    string? AssignedDepartment,
    DateTime? DueDate,
    DateTime? ResolvedAt,
    DateTime CreatedAt
);

public record CreateRoadIssueRequest(
    string Title,
    string? Description,
    IssueType Type,
    IssueSeverity Severity,
    double Latitude,
    double Longitude
);

public record AISubmitRequest(
    IssueType Type,
    IssueSeverity Severity,
    double Latitude,
    double Longitude,
    double AiConfidence,
    string AiModelVersion,
    string? ImageUrl
);

public record AssignIssueRequest(
    string AssignedToUserId,
    string Department,
    DateTime DueDate
);

public record ResolveIssueRequest(string ResolutionNotes);

public record IssueFilterDto(
    IssueType? Type = null,
    IssueSeverity? Severity = null,
    IssueStatus? Status = null,
    string? WardName = null,
    DateTime? From = null,
    DateTime? To = null,
    int Page = 1,
    int PageSize = 20
);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int Total,
    int Page,
    int PageSize
)
{
    public int TotalPages => (int)Math.Ceiling(Total / (double)PageSize);
    public bool HasNextPage => Page < TotalPages;
    public bool HasPreviousPage => Page > 1;
}

public record GarbageReportDto(
    Guid Id,
    string GarbageType,
    string Severity,
    string Status,
    double Latitude,
    double Longitude,
    string? Address,
    string? WardName,
    double AiConfidenceScore,
    double EstimatedAreaSqMeters,
    bool IsRecurringHotspot,
    int RecurrenceCount,
    string? ImageUrl,
    DateTime CreatedAt
);

public record TreeDetectionDto(
    Guid Id,
    double Latitude,
    double Longitude,
    string? Species,
    string Status,
    string HealthScore,
    double CanopyDiameterMeters,
    double EstimatedHeightMeters,
    double AiConfidenceScore,
    bool RequiresAttention,
    string? AttentionReason,
    string? WardName,
    string? ImageUrl,
    DateTime CreatedAt
);

public record AIDetectionResult(
    bool HasDetection,
    IssueType? DetectedType,
    IssueSeverity? Severity,
    double Confidence,
    string ModelVersion,
    List<BoundingBox> Detections,
    bool IsDuplicate,
    string? DuplicateIssueId
);

public record BoundingBox(
    string Label,
    double Confidence,
    double X, double Y,
    double Width, double Height
);

public record AddressInfo(
    string? FormattedAddress,
    string? Street,
    string? City,
    string? District,
    string? Ward,
    string? PostalCode,
    string? Country
);

public record HeatmapPointDto(double Lat, double Lon, double Weight);

public record TrendDataDto(string Label, double Value, DateTime Date);

public record DashboardSummaryDto(
    int TotalIssues,
    int ActiveIssues,
    int ResolvedIssues,
    int TodayDetections,
    int TotalTrees,
    int GarbageHotspots,
    double AverageResolutionHours,
    double EnvironmentalScore,
    List<TrendDataDto> WeeklyTrend,
    Dictionary<string, int> IssuesByType,
    Dictionary<string, int> IssuesBySeverity
);
