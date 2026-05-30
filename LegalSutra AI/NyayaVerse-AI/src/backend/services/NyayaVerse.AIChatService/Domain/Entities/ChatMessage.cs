using NyayaVerse.SharedKernel.Domain;

namespace NyayaVerse.AIChatService.Domain.Entities;

public class ChatMessage : BaseEntity
{
    public Guid SessionId { get; private set; }
    public MessageRole Role { get; private set; }
    public string Content { get; private set; } = default!;
    public string? FormattedContent { get; private set; }
    public int TokenCount { get; private set; }
    public double? ConfidenceScore { get; private set; }
    public IList<LegalCitation> Citations { get; private set; } = [];
    public string? ModelUsed { get; private set; }
    public long? LatencyMs { get; private set; }
    public MessageCategory Category { get; private set; }
    public bool IsFlagged { get; private set; }
    public string? FlagReason { get; private set; }

    private ChatMessage() { }

    public static ChatMessage CreateUser(Guid sessionId, string content) =>
        new()
        {
            SessionId = sessionId,
            Role = MessageRole.User,
            Content = content,
            Category = ClassifyMessage(content)
        };

    public static ChatMessage CreateAssistant(
        Guid sessionId,
        string content,
        int tokenCount,
        double? confidence = null,
        IList<LegalCitation>? citations = null,
        string? model = null,
        long? latencyMs = null) =>
        new()
        {
            SessionId = sessionId,
            Role = MessageRole.Assistant,
            Content = content,
            TokenCount = tokenCount,
            ConfidenceScore = confidence,
            Citations = citations ?? [],
            ModelUsed = model ?? "gpt-4o",
            LatencyMs = latencyMs
        };

    private static MessageCategory ClassifyMessage(string content)
    {
        var lower = content.ToLower();
        if (lower.Contains("bail") || lower.Contains("जमानत")) return MessageCategory.BailApplication;
        if (lower.Contains("fir") || lower.Contains("एफआईआर")) return MessageCategory.FIRGuidance;
        if (lower.Contains("contract") || lower.Contains("अनुबंध")) return MessageCategory.ContractDrafting;
        if (lower.Contains("ipc") || lower.Contains("bns") || lower.Contains("धारा")) return MessageCategory.ActExplanation;
        if (lower.Contains("constitution") || lower.Contains("संविधान") || lower.Contains("article")) return MessageCategory.ConstitutionQuery;
        return MessageCategory.General;
    }
}

public enum MessageRole { System, User, Assistant }
public enum MessageCategory
{
    General,
    ConstitutionQuery,
    ActExplanation,
    CaseAnalysis,
    BailApplication,
    FIRGuidance,
    ContractDrafting,
    LegalNotice,
    CourtProcedure
}

public class LegalCitation
{
    public string Source { get; set; } = default!;
    public string Title { get; set; } = default!;
    public string? Section { get; set; }
    public string? Url { get; set; }
    public double RelevanceScore { get; set; }
}
