using Azure.AI.OpenAI;
using Microsoft.Extensions.Options;
using NyayaVerse.AIChatService.Domain.Entities;
using OpenAI.Chat;
using System.Text;
using System.Text.Json;

namespace NyayaVerse.AIChatService.Application.Services;

public interface ILegalAIService
{
    Task<LegalAIResponse> ChatAsync(LegalChatRequest request, CancellationToken ct = default);
    IAsyncEnumerable<string> StreamChatAsync(LegalChatRequest request, CancellationToken ct = default);
    Task<string> DraftDocumentAsync(DocumentDraftRequest request, CancellationToken ct = default);
    Task<string> ExplainLawAsync(string lawSection, string language, CancellationToken ct = default);
}

public class LegalAIService(IOptions<AzureOpenAISettings> settings, ILogger<LegalAIService> logger) : ILegalAIService
{
    private readonly AzureOpenAISettings _settings = settings.Value;
    private readonly AzureOpenAIClient _client = new(
        new Uri(settings.Value.Endpoint),
        new Azure.AzureKeyCredential(settings.Value.ApiKey));

    private const string LegalSystemPrompt = """
        You are NyayaMitra (न्यायमित्र), an expert AI Legal Assistant for India specializing in:
        - Indian Constitution (all articles and amendments)
        - Indian Penal Code (IPC) and Bharatiya Nyaya Sanhita (BNS) 2023
        - Code of Criminal Procedure (CrPC) and Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023
        - Civil Procedure Code (CPC)
        - Evidence Act and Bharatiya Sakshya Adhiniyam 2023
        - Supreme Court and High Court judgments
        - All Central and State legislations
        - FIR procedures and bail applications
        - Legal notice drafting and contract analysis

        Guidelines:
        1. Always cite specific sections, articles, or case references
        2. Provide practical, actionable advice
        3. Clarify when professional legal consultation is required
        4. Support responses in the user's preferred language
        5. Do not provide advice that could harm individuals or obstruct justice
        6. Always mention landmark Supreme Court cases where relevant
        7. Highlight constitutional rights when applicable

        Format responses with clear headings, numbered points where appropriate, and citation references.
        """;

    public async Task<LegalAIResponse> ChatAsync(LegalChatRequest request, CancellationToken ct = default)
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();
        try
        {
            var messages = BuildMessages(request);
            var chatClient = _client.GetChatClient(_settings.DeploymentName);

            var options = new ChatCompletionOptions
            {
                Temperature = 0.3f,
                MaxOutputTokenCount = 4096,
            };

            var completion = await chatClient.CompleteChatAsync(messages, options, ct);
            sw.Stop();

            var content = completion.Value.Content[0].Text;
            var citations = ExtractCitations(content);

            return new LegalAIResponse(
                Content: content,
                TokenCount: completion.Value.Usage.TotalTokenCount,
                ConfidenceScore: CalculateConfidence(content, request.Query),
                Citations: citations,
                Model: _settings.DeploymentName,
                LatencyMs: sw.ElapsedMilliseconds
            );
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "AI chat failed for query: {Query}", request.Query[..Math.Min(100, request.Query.Length)]);
            throw;
        }
    }

    public async IAsyncEnumerable<string> StreamChatAsync(LegalChatRequest request, CancellationToken ct = default)
    {
        var messages = BuildMessages(request);
        var chatClient = _client.GetChatClient(_settings.DeploymentName);

        var options = new ChatCompletionOptions { Temperature = 0.3f, MaxOutputTokenCount = 4096 };

        await foreach (var update in chatClient.CompleteChatStreamingAsync(messages, options, ct))
        {
            foreach (var contentUpdate in update.ContentUpdate)
            {
                if (!string.IsNullOrEmpty(contentUpdate.Text))
                    yield return contentUpdate.Text;
            }
        }
    }

    public async Task<string> DraftDocumentAsync(DocumentDraftRequest request, CancellationToken ct = default)
    {
        var prompt = request.DocumentType switch
        {
            "bail_application" => BuildBailApplicationPrompt(request),
            "legal_notice" => BuildLegalNoticePrompt(request),
            "fir" => BuildFIRGuidancePrompt(request),
            "contract" => BuildContractPrompt(request),
            "affidavit" => BuildAffidavitPrompt(request),
            _ => $"Draft a {request.DocumentType} for India with the following details: {request.Details}"
        };

        var chatClient = _client.GetChatClient(_settings.DeploymentName);
        var messages = new List<ChatMessage>
        {
            new SystemChatMessage(LegalSystemPrompt),
            new UserChatMessage(prompt)
        };

        var completion = await chatClient.CompleteChatAsync(messages, ct: ct);
        return completion.Value.Content[0].Text;
    }

    public async Task<string> ExplainLawAsync(string lawSection, string language, CancellationToken ct = default)
    {
        var langInstruction = language != "en"
            ? $"Please respond in {GetLanguageName(language)} (and English)."
            : "";

        var prompt = $"""
            Explain the following Indian law provision in simple, easy-to-understand language for a common citizen:

            {lawSection}

            Include:
            1. What it means in plain language
            2. Who it applies to
            3. Practical examples
            4. Key court interpretations
            5. Related sections/articles

            {langInstruction}
            """;

        var chatClient = _client.GetChatClient(_settings.DeploymentName);
        var messages = new List<ChatMessage>
        {
            new SystemChatMessage(LegalSystemPrompt),
            new UserChatMessage(prompt)
        };

        var completion = await chatClient.CompleteChatAsync(messages, ct: ct);
        return completion.Value.Content[0].Text;
    }

    private List<ChatMessage> BuildMessages(LegalChatRequest request)
    {
        var systemPrompt = LegalSystemPrompt;
        if (request.Language != "en")
            systemPrompt += $"\n\nRespond in {GetLanguageName(request.Language)} whenever possible.";
        if (!string.IsNullOrEmpty(request.CaseContext))
            systemPrompt += $"\n\nCase Context: {request.CaseContext}";

        var messages = new List<ChatMessage> { new SystemChatMessage(systemPrompt) };

        foreach (var msg in request.History.TakeLast(10))
        {
            messages.Add(msg.Role == "user"
                ? new UserChatMessage(msg.Content)
                : new AssistantChatMessage(msg.Content));
        }

        messages.Add(new UserChatMessage(request.Query));
        return messages;
    }

    private static IList<LegalCitation> ExtractCitations(string content)
    {
        var citations = new List<LegalCitation>();
        var patterns = new[]
        {
            (Pattern: @"Section\s+(\d+[A-Z]?)\s+(?:of\s+)?(?:IPC|BNS|CrPC|BNSS|CPC|Evidence Act)", Source: "Statute"),
            (Pattern: @"Article\s+(\d+[A-Z]?)\s+of\s+(?:the\s+)?Constitution", Source: "Constitution"),
            (Pattern: @"AIR\s+\d{4}\s+SC\s+\d+", Source: "Supreme Court"),
            (Pattern: @"\(\d{4}\)\s+\d+\s+SCC\s+\d+", Source: "Supreme Court"),
        };

        foreach (var (pattern, source) in patterns)
        {
            var matches = System.Text.RegularExpressions.Regex.Matches(content, pattern);
            foreach (System.Text.RegularExpressions.Match match in matches)
            {
                citations.Add(new LegalCitation
                {
                    Source = source,
                    Title = match.Value,
                    RelevanceScore = 0.9
                });
            }
        }

        return citations.DistinctBy(c => c.Title).ToList();
    }

    private static double CalculateConfidence(string response, string query) =>
        response.Length > 200 ? 0.85 : 0.65;

    private static string GetLanguageName(string code) => code switch
    {
        "hi" => "Hindi (हिंदी)",
        "ta" => "Tamil (தமிழ்)",
        "te" => "Telugu (తెలుగు)",
        "kn" => "Kannada (ಕನ್ನಡ)",
        "ml" => "Malayalam (മലയാളം)",
        "bn" => "Bengali (বাংলা)",
        "mr" => "Marathi (मराठी)",
        "gu" => "Gujarati (ગુજરાતી)",
        "pa" => "Punjabi (ਪੰਜਾਬੀ)",
        "or" => "Odia (ଓଡ଼ିଆ)",
        _ => "English"
    };

    private static string BuildBailApplicationPrompt(DocumentDraftRequest req) => $"""
        Draft a comprehensive bail application for Indian court with these details:
        Accused: {req.Details.GetValueOrDefault("accusedName", "Applicant")}
        FIR Number: {req.Details.GetValueOrDefault("firNumber", "As provided")}
        Sections: {req.Details.GetValueOrDefault("sections", "As applicable")}
        Court: {req.Details.GetValueOrDefault("court", "Honorable Sessions Court")}
        Grounds: {req.Details.GetValueOrDefault("grounds", "Standard bail grounds")}

        Include: proper legal format, relevant sections (CrPC/BNSS), grounds for bail,
        supporting case laws, prayer clause, and verification.
        """;

    private static string BuildLegalNoticePrompt(DocumentDraftRequest req) => $"""
        Draft a formal legal notice as per Indian law:
        Sender: {req.Details.GetValueOrDefault("sender", "Complainant")}
        Recipient: {req.Details.GetValueOrDefault("recipient", "Respondent")}
        Subject: {req.Details.GetValueOrDefault("subject", "Legal matter")}
        Demand: {req.Details.GetValueOrDefault("demand", "As specified")}

        Include: proper format, legal basis, demand, response timeline (15/30/60 days), consequences.
        """;

    private static string BuildFIRGuidancePrompt(DocumentDraftRequest req) => $"""
        Provide complete FIR (First Information Report) guidance for India:
        Incident Type: {req.Details.GetValueOrDefault("incidentType", "As described")}
        Location: {req.Details.GetValueOrDefault("location", "As provided")}

        Provide: applicable IPC/BNS sections, how to file FIR, rights of complainant,
        zero FIR procedure, complaint format, and escalation if police refuses.
        """;

    private static string BuildContractPrompt(DocumentDraftRequest req) => $"""
        Draft a comprehensive contract as per Indian Contract Act, 1872:
        Contract Type: {req.Details.GetValueOrDefault("contractType", "Service Agreement")}
        Party A: {req.Details.GetValueOrDefault("partyA", "First Party")}
        Party B: {req.Details.GetValueOrDefault("partyB", "Second Party")}
        Subject: {req.Details.GetValueOrDefault("subject", "As specified")}

        Include: all standard clauses, governing law (India), dispute resolution (arbitration),
        stamp duty requirements, and execution clause.
        """;

    private static string BuildAffidavitPrompt(DocumentDraftRequest req) => $"""
        Draft an affidavit as per Indian law requirements:
        Deponent: {req.Details.GetValueOrDefault("deponent", "Deponent")}
        Purpose: {req.Details.GetValueOrDefault("purpose", "General affidavit")}
        State: {req.Details.GetValueOrDefault("state", "Delhi")}

        Include: proper format, verification clause, notarization guidance,
        stamp paper requirement, and declaration as per Indian Oaths Act, 1969.
        """;
}

public record LegalChatRequest(
    string Query,
    string Language,
    IList<ChatHistoryItem> History,
    string? CaseContext,
    Guid SessionId,
    Guid UserId
);

public record ChatHistoryItem(string Role, string Content);

public record LegalAIResponse(
    string Content,
    int TokenCount,
    double? ConfidenceScore,
    IList<LegalCitation> Citations,
    string Model,
    long LatencyMs
);

public record DocumentDraftRequest(
    string DocumentType,
    Dictionary<string, string> Details,
    string Language = "en"
);

public class AzureOpenAISettings
{
    public string Endpoint { get; set; } = default!;
    public string ApiKey { get; set; } = default!;
    public string DeploymentName { get; set; } = "gpt-4o";
    public string EmbeddingDeployment { get; set; } = "text-embedding-3-large";
}
