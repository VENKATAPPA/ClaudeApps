using SmartCity.Domain.Enums;

namespace SmartCity.Domain.Entities;

public class Notification : BaseEntity
{
    public string UserId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Message { get; private set; } = string.Empty;
    public NotificationType Type { get; private set; }
    public string? RelatedEntityId { get; private set; }
    public string? RelatedEntityType { get; private set; }
    public bool IsRead { get; private set; }
    public bool IsPushSent { get; private set; }
    public bool IsEmailSent { get; private set; }
    public DateTime? ReadAt { get; private set; }

    private Notification() { }

    public static Notification Create(string userId, string title, string message,
        NotificationType type, string? entityId = null, string? entityType = null)
    {
        return new Notification
        {
            UserId = userId,
            Title = title,
            Message = message,
            Type = type,
            RelatedEntityId = entityId,
            RelatedEntityType = entityType,
            IsRead = false,
            CreatedBy = "system"
        };
    }

    public void MarkRead()
    {
        IsRead = true;
        ReadAt = DateTime.UtcNow;
    }

    public void MarkPushSent() => IsPushSent = true;
    public void MarkEmailSent() => IsEmailSent = true;
}
