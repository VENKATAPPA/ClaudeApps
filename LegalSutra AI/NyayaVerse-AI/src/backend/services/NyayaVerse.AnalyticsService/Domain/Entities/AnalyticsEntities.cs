namespace NyayaVerse.AnalyticsService.Domain.Entities;

public class UserMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public string UserType { get; set; } = default!;
    public string? State { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastActiveAt { get; set; } = DateTime.UtcNow;
    public int TotalSessions { get; set; }
    public int TotalChats { get; set; }
}

public class AIChatMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public Guid SessionId { get; set; }
    public string MessageCategory { get; set; } = "General";
    public int TokenCount { get; set; }
    public long LatencyMs { get; set; }
    public double ConfidenceScore { get; set; }
    public string Language { get; set; } = "en";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CaseAnalysisMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public string CaseType { get; set; } = default!;
    public double WinningProbability { get; set; }
    public double RiskScore { get; set; }
    public double ConfidenceScore { get; set; }
    public string? State { get; set; }
    public long ProcessingTimeMs { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class DocumentMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public string DocumentType { get; set; } = default!;
    public long FileSizeBytes { get; set; }
    public double OcrConfidence { get; set; }
    public long ProcessingTimeMs { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class SearchMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public string QueryText { get; set; } = default!;
    public string SearchScope { get; set; } = "All";
    public int ResultCount { get; set; }
    public long LatencyMs { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CourtMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string CourtId { get; set; } = default!;
    public string CourtName { get; set; } = default!;
    public string CourtType { get; set; } = default!;
    public string State { get; set; } = default!;
    public int TotalPendingCases { get; set; }
    public int AvgPendingDays { get; set; }
    public int CasesDisposedThisYear { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class JudgeMetric
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string JudgeId { get; set; } = default!;
    public string JudgeName { get; set; } = default!;
    public string CourtId { get; set; } = default!;
    public int TotalCasesDisposed { get; set; }
    public double AvgDisposalDays { get; set; }
    public int PendingCases { get; set; }
    public double DisposalRate { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
