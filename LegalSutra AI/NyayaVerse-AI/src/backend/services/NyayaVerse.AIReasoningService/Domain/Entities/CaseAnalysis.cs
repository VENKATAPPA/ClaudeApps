using NyayaVerse.SharedKernel.Domain;

namespace NyayaVerse.AIReasoningService.Domain.Entities;

public class CaseAnalysis : BaseEntity
{
    public Guid UserId { get; private set; }
    public string CaseTitle { get; private set; } = default!;
    public CaseType CaseType { get; private set; }
    public AnalysisStatus Status { get; private set; } = AnalysisStatus.Pending;

    // Input documents
    public IList<string> DocumentUrls { get; private set; } = [];
    public string? RawText { get; private set; }

    // AI Analysis Results
    public double? WinningProbability { get; private set; }
    public double? BailProbability { get; private set; }
    public double? SettlementProbability { get; private set; }
    public double? OverallRiskScore { get; private set; }
    public string? AISummary { get; private set; }
    public IList<LegalPoint> PositivePoints { get; private set; } = [];
    public IList<LegalPoint> NegativePoints { get; private set; } = [];
    public IList<RiskFactor> RiskFactors { get; private set; } = [];
    public IList<SimilarJudgment> SimilarJudgments { get; private set; } = [];
    public IList<string> MissingEvidence { get; private set; } = [];
    public IList<ConstitutionalConflict> ConstitutionalConflicts { get; private set; } = [];
    public IList<string> Recommendations { get; private set; } = [];
    public string? AIReasoningTrace { get; private set; }
    public double? ConfidenceScore { get; private set; }
    public DateTime? CompletedAt { get; private set; }
    public long? ProcessingTimeMs { get; private set; }

    private CaseAnalysis() { }

    public static CaseAnalysis Create(Guid userId, string caseTitle, CaseType caseType, string? rawText = null) =>
        new()
        {
            UserId = userId,
            CaseTitle = caseTitle,
            CaseType = caseType,
            RawText = rawText,
            Status = AnalysisStatus.Processing
        };

    public void SetAnalysisResult(CaseAnalysisResult result)
    {
        WinningProbability = result.WinningProbability;
        BailProbability = result.BailProbability;
        SettlementProbability = result.SettlementProbability;
        OverallRiskScore = result.OverallRiskScore;
        AISummary = result.AISummary;
        PositivePoints = result.PositivePoints;
        NegativePoints = result.NegativePoints;
        RiskFactors = result.RiskFactors;
        SimilarJudgments = result.SimilarJudgments;
        MissingEvidence = result.MissingEvidence;
        ConstitutionalConflicts = result.ConstitutionalConflicts;
        Recommendations = result.Recommendations;
        AIReasoningTrace = result.ReasoningTrace;
        ConfidenceScore = result.ConfidenceScore;
        Status = AnalysisStatus.Completed;
        CompletedAt = DateTime.UtcNow;
        ProcessingTimeMs = result.ProcessingTimeMs;
    }

    public void SetFailed(string error)
    {
        Status = AnalysisStatus.Failed;
        AISummary = $"Analysis failed: {error}";
    }
}

public enum CaseType
{
    Criminal, Civil, Constitutional, FamilyLaw, LaborLaw, PropertyDispute,
    ConsumerForum, TaxDispute, IntellectualProperty, ArbitrationDispute
}

public enum AnalysisStatus { Pending, Processing, Completed, Failed }

public record LegalPoint(string Point, string Section, double Strength, string Category);
public record RiskFactor(string Factor, RiskLevel Level, string Description, string Mitigation);
public record SimilarJudgment(string CaseTitle, string Citation, double Similarity, string Outcome, string Relevance);
public record ConstitutionalConflict(string Article, string Issue, string Impact);
public enum RiskLevel { Low, Medium, High, Critical }

public record CaseAnalysisResult(
    double WinningProbability,
    double? BailProbability,
    double SettlementProbability,
    double OverallRiskScore,
    string AISummary,
    IList<LegalPoint> PositivePoints,
    IList<LegalPoint> NegativePoints,
    IList<RiskFactor> RiskFactors,
    IList<SimilarJudgment> SimilarJudgments,
    IList<string> MissingEvidence,
    IList<ConstitutionalConflict> ConstitutionalConflicts,
    IList<string> Recommendations,
    string? ReasoningTrace,
    double ConfidenceScore,
    long ProcessingTimeMs
);
