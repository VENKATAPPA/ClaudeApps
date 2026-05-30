using SmartCity.Domain.Enums;
using SmartCity.Domain.ValueObjects;

namespace SmartCity.Domain.Entities;

public class RoadIssue : BaseEntity
{
    public string Title { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public IssueType Type { get; private set; }
    public IssueSeverity Severity { get; private set; }
    public IssueStatus Status { get; private set; }
    public GpsLocation Location { get; private set; } = null!;
    public string? Address { get; private set; }
    public string? WardName { get; private set; }
    public string? MunicipalZoneId { get; private set; }
    public string? ReportedByUserId { get; private set; }
    public string? AssignedToUserId { get; private set; }
    public string? AssignedDepartment { get; private set; }
    public double AiConfidenceScore { get; private set; }
    public string? AiModelVersion { get; private set; }
    public bool IsAiDetected { get; private set; }
    public bool IsDuplicate { get; private set; }
    public string? DuplicateOfIssueId { get; private set; }
    public int UpvoteCount { get; private set; }
    public DateTime? ResolvedAt { get; private set; }
    public DateTime? DueDate { get; private set; }
    public string? ResolutionNotes { get; private set; }
    public string? ImageUrl { get; private set; }
    public string? ThumbnailUrl { get; private set; }
    public string? VideoUrl { get; private set; }

    private RoadIssue() { }

    public static RoadIssue CreateFromAI(IssueType type, IssueSeverity severity,
        GpsLocation location, double confidence, string modelVersion,
        string? imageUrl, string reportedByUserId)
    {
        return new RoadIssue
        {
            Title = $"{type} detected",
            Type = type,
            Severity = severity,
            Status = IssueStatus.Detected,
            Location = location,
            AiConfidenceScore = confidence,
            AiModelVersion = modelVersion,
            IsAiDetected = true,
            ImageUrl = imageUrl,
            ReportedByUserId = reportedByUserId,
            CreatedBy = reportedByUserId
        };
    }

    public static RoadIssue CreateManual(string title, string? description, IssueType type,
        IssueSeverity severity, GpsLocation location, string reportedByUserId,
        string? imageUrl = null)
    {
        return new RoadIssue
        {
            Title = title,
            Description = description,
            Type = type,
            Severity = severity,
            Status = IssueStatus.Reported,
            Location = location,
            IsAiDetected = false,
            ImageUrl = imageUrl,
            ReportedByUserId = reportedByUserId,
            CreatedBy = reportedByUserId
        };
    }

    public void Assign(string userId, string department, DateTime dueDate, string by)
    {
        AssignedToUserId = userId;
        AssignedDepartment = department;
        DueDate = dueDate;
        Status = IssueStatus.Assigned;
        MarkUpdated(by);
    }

    public void StartWork(string by)
    {
        Status = IssueStatus.InProgress;
        MarkUpdated(by);
    }

    public void Resolve(string notes, string by)
    {
        Status = IssueStatus.Resolved;
        ResolutionNotes = notes;
        ResolvedAt = DateTime.UtcNow;
        MarkUpdated(by);
    }

    public void MarkDuplicate(string originalIssueId, string by)
    {
        IsDuplicate = true;
        DuplicateOfIssueId = originalIssueId;
        Status = IssueStatus.Duplicate;
        MarkUpdated(by);
    }

    public void EnrichAddress(string address, string ward, string zone)
    {
        Address = address;
        WardName = ward;
        MunicipalZoneId = zone;
    }

    public void Upvote() => UpvoteCount++;
    public void Downvote() => UpvoteCount = Math.Max(0, UpvoteCount - 1);
}
