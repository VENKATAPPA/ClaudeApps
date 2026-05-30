namespace SmartCity.Domain.Entities;

public class AuditLog
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Action { get; private set; } = string.Empty;
    public string EntityType { get; private set; } = string.Empty;
    public string? EntityId { get; private set; }
    public string? UserId { get; private set; }
    public string? UserEmail { get; private set; }
    public string? IpAddress { get; private set; }
    public string? OldValues { get; private set; }
    public string? NewValues { get; private set; }
    public DateTime Timestamp { get; private set; } = DateTime.UtcNow;
    public bool IsSuccess { get; private set; }
    public string? ErrorMessage { get; private set; }

    private AuditLog() { }

    public static AuditLog Create(string action, string entityType, string? entityId,
        string? userId, string? userEmail, string? ip = null,
        string? oldValues = null, string? newValues = null)
    {
        return new AuditLog
        {
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            UserId = userId,
            UserEmail = userEmail,
            IpAddress = ip,
            OldValues = oldValues,
            NewValues = newValues,
            IsSuccess = true
        };
    }

    public static AuditLog CreateFailure(string action, string entityType,
        string? userId, string? userEmail, string error, string? ip = null)
    {
        return new AuditLog
        {
            Action = action,
            EntityType = entityType,
            UserId = userId,
            UserEmail = userEmail,
            IpAddress = ip,
            IsSuccess = false,
            ErrorMessage = error
        };
    }
}
