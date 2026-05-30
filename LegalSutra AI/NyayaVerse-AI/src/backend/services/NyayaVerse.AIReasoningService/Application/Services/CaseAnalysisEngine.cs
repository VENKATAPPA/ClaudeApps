using Azure.AI.OpenAI;
using Microsoft.Extensions.Options;
using NyayaVerse.AIReasoningService.Domain.Entities;
using OpenAI.Chat;
using System.Text.Json;

namespace NyayaVerse.AIReasoningService.Application.Services;

public interface ICaseAnalysisEngine
{
    Task<CaseAnalysisResult> AnalyzeCaseAsync(AnalyzeCaseRequest request, CancellationToken ct = default);
    Task<JudgmentSummary> SummarizeJudgmentAsync(string judgmentText, CancellationToken ct = default);
    Task<PrecedentReport> FindSimilarPrecedentsAsync(string caseDescription, CaseType caseType, CancellationToken ct = default);
}

public class CaseAnalysisEngine(
    IOptions<AzureOpenAISettings> settings,
    ILogger<CaseAnalysisEngine> logger) : ICaseAnalysisEngine
{
    private readonly AzureOpenAIClient _client = new(
        new Uri(settings.Value.Endpoint),
        new Azure.AzureKeyCredential(settings.Value.ApiKey));
    private readonly string _deployment = settings.Value.DeploymentName;

    private const string AnalysisSystemPrompt = """
        You are an expert Indian legal AI analyst. Analyze the provided case material and return a comprehensive
        structured JSON analysis covering all aspects of the legal case under Indian law.

        Your analysis must be objective, based on legal principles, and include:
        1. Probability assessments (0.0 to 1.0)
        2. Specific legal points with citations
        3. Risk factors with mitigation strategies
        4. Similar landmark judgments
        5. Constitutional implications if any
        6. Practical recommendations

        Always cite specific sections, articles, and case references.
        Base probabilities on legal merits, precedents, and factual circumstances.
        """;

    public async Task<CaseAnalysisResult> AnalyzeCaseAsync(AnalyzeCaseRequest request, CancellationToken ct = default)
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();
        logger.LogInformation("Analyzing case: {Title} [{Type}]", request.CaseTitle, request.CaseType);

        var prompt = BuildAnalysisPrompt(request);
        var chatClient = _client.GetChatClient(_deployment);

        var completion = await chatClient.CompleteChatAsync(
        [
            new SystemChatMessage(AnalysisSystemPrompt),
            new UserChatMessage(prompt)
        ], new ChatCompletionOptions { Temperature = 0.2f, MaxOutputTokenCount = 8192 }, ct);

        sw.Stop();
        var content = completion.Value.Content[0].Text;

        return ParseAnalysisResponse(content, sw.ElapsedMilliseconds);
    }

    public async Task<JudgmentSummary> SummarizeJudgmentAsync(string judgmentText, CancellationToken ct = default)
    {
        var prompt = $"""
            Analyze and summarize the following Indian court judgment. Provide a structured summary including:
            1. Case name, citation, and court
            2. Facts of the case (brief)
            3. Legal issues raised
            4. Arguments of parties
            5. Court's reasoning and observations
            6. Final judgment/order
            7. Ratio decidendi (binding legal principle)
            8. Obiter dicta
            9. Impact and significance
            10. Related precedents cited

            Judgment Text:
            {judgmentText[..Math.Min(12000, judgmentText.Length)]}
            """;

        var chatClient = _client.GetChatClient(_deployment);
        var completion = await chatClient.CompleteChatAsync(
        [
            new SystemChatMessage("You are an expert Indian legal analyst specializing in judgment analysis."),
            new UserChatMessage(prompt)
        ], ct: ct);

        return new JudgmentSummary(completion.Value.Content[0].Text);
    }

    public async Task<PrecedentReport> FindSimilarPrecedentsAsync(string caseDescription, CaseType caseType, CancellationToken ct = default)
    {
        var prompt = $"""
            Based on this {caseType} case description under Indian law:
            {caseDescription}

            Identify and analyze the most relevant similar judgments from:
            1. Supreme Court of India
            2. Various High Courts
            3. National Consumer Disputes Redressal Commission (if applicable)

            For each similar case provide:
            - Full case citation
            - Brief facts
            - Key holding
            - Relevance to current case
            - Whether it favors or opposes current case
            - Key sections of law applied

            Format as structured list.
            """;

        var chatClient = _client.GetChatClient(_deployment);
        var completion = await chatClient.CompleteChatAsync(
        [
            new SystemChatMessage("You are an expert in Indian case law research."),
            new UserChatMessage(prompt)
        ], ct: ct);

        return new PrecedentReport(caseType, completion.Value.Content[0].Text);
    }

    private static string BuildAnalysisPrompt(AnalyzeCaseRequest request) => $"""
        Analyze this {request.CaseType} case under Indian law and return a JSON object with this exact structure:
        {{
          "winningProbability": 0.0-1.0,
          "bailProbability": 0.0-1.0 or null (for non-criminal cases),
          "settlementProbability": 0.0-1.0,
          "overallRiskScore": 0.0-1.0,
          "aiSummary": "comprehensive summary...",
          "positivePoints": [
            {{"point": "...", "section": "IPC/BNS/CPC section", "strength": 0.0-1.0, "category": "procedural/substantive/evidence"}}
          ],
          "negativePoints": [...same structure...],
          "riskFactors": [
            {{"factor": "...", "level": "Low/Medium/High/Critical", "description": "...", "mitigation": "..."}}
          ],
          "similarJudgments": [
            {{"caseTitle": "...", "citation": "AIR/SCC citation", "similarity": 0.0-1.0, "outcome": "...", "relevance": "..."}}
          ],
          "missingEvidence": ["evidence item 1", ...],
          "constitutionalConflicts": [
            {{"article": "Article 21", "issue": "...", "impact": "..."}}
          ],
          "recommendations": ["recommendation 1", ...],
          "confidenceScore": 0.0-1.0
        }}

        Case Title: {request.CaseTitle}
        Case Type: {request.CaseType}
        Case Description: {request.CaseDescription}
        Applicable Sections: {string.Join(", ", request.Sections ?? [])}
        Court Level: {request.CourtLevel ?? "Not specified"}

        Document Extracts:
        {request.DocumentText?[..Math.Min(8000, request.DocumentText?.Length ?? 0)] ?? "No documents provided"}
        """;

    private static CaseAnalysisResult ParseAnalysisResponse(string content, long processingMs)
    {
        try
        {
            var jsonStart = content.IndexOf('{');
            var jsonEnd = content.LastIndexOf('}');
            if (jsonStart >= 0 && jsonEnd > jsonStart)
            {
                var json = content[jsonStart..(jsonEnd + 1)];
                var parsed = JsonSerializer.Deserialize<JsonElement>(json);

                return new CaseAnalysisResult(
                    WinningProbability: parsed.GetProperty("winningProbability").GetDouble(),
                    BailProbability: parsed.TryGetProperty("bailProbability", out var bp) && bp.ValueKind != JsonValueKind.Null
                        ? bp.GetDouble() : null,
                    SettlementProbability: parsed.GetProperty("settlementProbability").GetDouble(),
                    OverallRiskScore: parsed.GetProperty("overallRiskScore").GetDouble(),
                    AISummary: parsed.GetProperty("aiSummary").GetString() ?? "",
                    PositivePoints: ParseLegalPoints(parsed, "positivePoints"),
                    NegativePoints: ParseLegalPoints(parsed, "negativePoints"),
                    RiskFactors: ParseRiskFactors(parsed),
                    SimilarJudgments: ParseSimilarJudgments(parsed),
                    MissingEvidence: ParseStringList(parsed, "missingEvidence"),
                    ConstitutionalConflicts: ParseConstitutionalConflicts(parsed),
                    Recommendations: ParseStringList(parsed, "recommendations"),
                    ReasoningTrace: null,
                    ConfidenceScore: parsed.TryGetProperty("confidenceScore", out var cs) ? cs.GetDouble() : 0.75,
                    ProcessingTimeMs: processingMs
                );
            }
        }
        catch (Exception) { /* fallback below */ }

        return new CaseAnalysisResult(0.5, null, 0.4, 0.5, content, [], [], [], [], [], [], [],
            null, 0.6, processingMs);
    }

    private static IList<LegalPoint> ParseLegalPoints(JsonElement root, string key)
    {
        if (!root.TryGetProperty(key, out var arr)) return [];
        return arr.EnumerateArray().Select(x => new LegalPoint(
            x.TryGetProperty("point", out var p) ? p.GetString() ?? "" : "",
            x.TryGetProperty("section", out var s) ? s.GetString() ?? "" : "",
            x.TryGetProperty("strength", out var st) ? st.GetDouble() : 0.5,
            x.TryGetProperty("category", out var c) ? c.GetString() ?? "general" : "general"
        )).ToList();
    }

    private static IList<RiskFactor> ParseRiskFactors(JsonElement root)
    {
        if (!root.TryGetProperty("riskFactors", out var arr)) return [];
        return arr.EnumerateArray().Select(x => new RiskFactor(
            x.TryGetProperty("factor", out var f) ? f.GetString() ?? "" : "",
            Enum.TryParse<RiskLevel>(x.TryGetProperty("level", out var l) ? l.GetString() : "Medium", out var level) ? level : RiskLevel.Medium,
            x.TryGetProperty("description", out var d) ? d.GetString() ?? "" : "",
            x.TryGetProperty("mitigation", out var m) ? m.GetString() ?? "" : ""
        )).ToList();
    }

    private static IList<SimilarJudgment> ParseSimilarJudgments(JsonElement root)
    {
        if (!root.TryGetProperty("similarJudgments", out var arr)) return [];
        return arr.EnumerateArray().Select(x => new SimilarJudgment(
            x.TryGetProperty("caseTitle", out var t) ? t.GetString() ?? "" : "",
            x.TryGetProperty("citation", out var c) ? c.GetString() ?? "" : "",
            x.TryGetProperty("similarity", out var s) ? s.GetDouble() : 0.5,
            x.TryGetProperty("outcome", out var o) ? o.GetString() ?? "" : "",
            x.TryGetProperty("relevance", out var r) ? r.GetString() ?? "" : ""
        )).ToList();
    }

    private static IList<ConstitutionalConflict> ParseConstitutionalConflicts(JsonElement root)
    {
        if (!root.TryGetProperty("constitutionalConflicts", out var arr)) return [];
        return arr.EnumerateArray().Select(x => new ConstitutionalConflict(
            x.TryGetProperty("article", out var a) ? a.GetString() ?? "" : "",
            x.TryGetProperty("issue", out var i) ? i.GetString() ?? "" : "",
            x.TryGetProperty("impact", out var im) ? im.GetString() ?? "" : ""
        )).ToList();
    }

    private static IList<string> ParseStringList(JsonElement root, string key)
    {
        if (!root.TryGetProperty(key, out var arr)) return [];
        return arr.EnumerateArray().Select(x => x.GetString() ?? "").Where(s => !string.IsNullOrEmpty(s)).ToList();
    }
}

public record AnalyzeCaseRequest(
    string CaseTitle,
    CaseType CaseType,
    string CaseDescription,
    IList<string>? Sections,
    string? CourtLevel,
    string? DocumentText,
    Guid UserId
);

public record JudgmentSummary(string Summary);
public record PrecedentReport(CaseType CaseType, string Report);
public class AzureOpenAISettings { public string Endpoint { get; set; } = ""; public string ApiKey { get; set; } = ""; public string DeploymentName { get; set; } = "gpt-4o"; }
