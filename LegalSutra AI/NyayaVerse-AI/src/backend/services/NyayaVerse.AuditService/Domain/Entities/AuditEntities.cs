namespace NyayaVerse.AuditService.Domain.Entities;

public class AuditLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid? UserId { get; set; }
    public string? UserEmail { get; set; }
    public string Action { get; set; } = default!;
    public string ResourceType { get; set; } = default!;
    public string? ResourceId { get; set; }
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public bool IsSuccess { get; set; } = true;
    public string? FailureReason { get; set; }
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
    public string? ServiceName { get; set; }
    public string? CorrelationId { get; set; }
}

public class SecurityEvent
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string EventType { get; set; } = default!;
    public Guid? UserId { get; set; }
    public string? Email { get; set; }
    public string? IpAddress { get; set; }
    public string Description { get; set; } = default!;
    public SecurityEventSeverity Severity { get; set; }
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
    public bool IsResolved { get; set; }
}

public enum SecurityEventSeverity { Info, Warning, Critical }
