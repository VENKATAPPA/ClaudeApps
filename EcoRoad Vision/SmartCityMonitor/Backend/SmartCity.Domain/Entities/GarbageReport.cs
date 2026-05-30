using SmartCity.Domain.Enums;
using SmartCity.Domain.ValueObjects;

namespace SmartCity.Domain.Entities;

public class GarbageReport : BaseEntity
{
    public GpsLocation Location { get; private set; } = null!;
    public GarbageType GarbageType { get; private set; }
    public IssueSeverity Severity { get; private set; }
    public IssueStatus Status { get; private set; }
    public double EstimatedAreaSqMeters { get; private set; }
    public double AiConfidenceScore { get; private set; }
    public string? ImageUrl { get; private set; }
    public string? Address { get; private set; }
    public string? WardName { get; private set; }
    public string? MunicipalZoneId { get; private set; }
    public string? ReportedByUserId { get; private set; }
    public string? AssignedToUserId { get; private set; }
    public DateTime? CollectedAt { get; private set; }
    public bool IsRecurringHotspot { get; private set; }
    public int RecurrenceCount { get; private set; }

    private GarbageReport() { }

    public static GarbageReport Create(GpsLocation location, GarbageType type,
        IssueSeverity severity, double confidence, string? imageUrl,
        string reportedByUserId, double estimatedArea = 0)
    {
        return new GarbageReport
        {
            Location = location,
            GarbageType = type,
            Severity = severity,
            Status = IssueStatus.Detected,
            AiConfidenceScore = confidence,
            ImageUrl = imageUrl,
            ReportedByUserId = reportedByUserId,
            EstimatedAreaSqMeters = estimatedArea,
            RecurrenceCount = 0,
            CreatedBy = reportedByUserId
        };
    }

    public void MarkCollected(string by)
    {
        Status = IssueStatus.Resolved;
        CollectedAt = DateTime.UtcNow;
        MarkUpdated(by);
    }

    public void IncrementRecurrence()
    {
        RecurrenceCount++;
        IsRecurringHotspot = RecurrenceCount >= 3;
    }

    public void Assign(string userId, string by)
    {
        AssignedToUserId = userId;
        Status = IssueStatus.Assigned;
        MarkUpdated(by);
    }
}
