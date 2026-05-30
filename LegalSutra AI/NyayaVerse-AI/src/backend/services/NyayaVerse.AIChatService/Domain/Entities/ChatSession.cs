using NyayaVerse.SharedKernel.Domain;

namespace NyayaVerse.AIChatService.Domain.Entities;

public class ChatSession : BaseEntity
{
    public Guid UserId { get; private set; }
    public string Title { get; private set; } = "New Legal Conversation";
    public string Language { get; private set; } = "en";
    public ChatSessionStatus Status { get; private set; } = ChatSessionStatus.Active;
    public string? CaseContext { get; private set; }
    public ICollection<ChatMessage> Messages { get; private set; } = [];
    public int TotalTokensUsed { get; private set; }
    public DateTime? LastMessageAt { get; private set; }

    private ChatSession() { }

    public static ChatSession Create(Guid userId, string? language = "en", string? caseContext = null) =>
        new()
        {
            UserId = userId,
            Language = language ?? "en",
            CaseContext = caseContext
        };

    public void AddMessage(ChatMessage message)
    {
        Messages.Add(message);
        TotalTokensUsed += message.TokenCount;
        LastMessageAt = DateTime.UtcNow;
        if (Messages.Count == 2 && message.Role == MessageRole.Assistant)
            Title = message.Content.Length > 60 ? message.Content[..57] + "..." : message.Content;
    }

    public void Archive() => Status = ChatSessionStatus.Archived;
}

public enum ChatSessionStatus { Active, Archived, Deleted }
