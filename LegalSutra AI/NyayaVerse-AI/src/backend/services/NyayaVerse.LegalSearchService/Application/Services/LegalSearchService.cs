using Azure.AI.OpenAI;
using Microsoft.Extensions.Options;
using OpenAI.Embeddings;
using System.Net.Http.Json;
using System.Text.Json;

namespace NyayaVerse.LegalSearchService.Application.Services;

public interface ILegalSearchService
{
    Task<LegalSearchResult> SearchAsync(LegalSearchQuery query, CancellationToken ct = default);
    Task<IList<LegalDocument>> GetSimilarDocumentsAsync(string text, string collection, int top = 5, CancellationToken ct = default);
    Task IndexDocumentAsync(LegalDocument document, CancellationToken ct = default);
    Task<ConstitutionArticle?> GetArticleAsync(int articleNumber, CancellationToken ct = default);
}

public class LegalSearchService(
    IOptions<AzureOpenAISettings> openAiSettings,
    IOptions<QdrantSettings> qdrantSettings,
    HttpClient httpClient,
    ILogger<LegalSearchService> logger) : ILegalSearchService
{
    private readonly AzureOpenAIClient _openAiClient = new(
        new Uri(openAiSettings.Value.Endpoint),
        new Azure.AzureKeyCredential(openAiSettings.Value.ApiKey));
    private readonly QdrantSettings _qdrant = qdrantSettings.Value;

    public async Task<LegalSearchResult> SearchAsync(LegalSearchQuery query, CancellationToken ct = default)
    {
        logger.LogInformation("Legal search: {Query}", query.Query[..Math.Min(100, query.Query.Length)]);

        var embedding = await GenerateEmbeddingAsync(query.Query, ct);
        var tasks = new List<Task<IList<ScoredDocument>>>();

        if (query.SearchIn.HasFlag(SearchScope.Constitution))
            tasks.Add(SearchCollectionAsync("constitution", embedding, query.Top, ct));
        if (query.SearchIn.HasFlag(SearchScope.Acts))
            tasks.Add(SearchCollectionAsync("legal_acts", embedding, query.Top, ct));
        if (query.SearchIn.HasFlag(SearchScope.Judgments))
            tasks.Add(SearchCollectionAsync("judgments", embedding, query.Top, ct));
        if (query.SearchIn.HasFlag(SearchScope.HighCourtJudgments))
            tasks.Add(SearchCollectionAsync("hc_judgments", embedding, query.Top, ct));

        var results = await Task.WhenAll(tasks);
        var allDocs = results.SelectMany(r => r)
            .OrderByDescending(d => d.Score)
            .Take(query.Top)
            .ToList();

        return new LegalSearchResult(
            Query: query.Query,
            Documents: allDocs,
            TotalFound: allDocs.Count,
            SearchedIn: query.SearchIn
        );
    }

    public async Task<IList<LegalDocument>> GetSimilarDocumentsAsync(string text, string collection, int top = 5, CancellationToken ct = default)
    {
        var embedding = await GenerateEmbeddingAsync(text, ct);
        var scored = await SearchCollectionAsync(collection, embedding, top, ct);
        return scored.Select(s => s.Document).ToList();
    }

    public async Task IndexDocumentAsync(LegalDocument document, CancellationToken ct = default)
    {
        var embedding = await GenerateEmbeddingAsync(document.Content, ct);

        var payload = new
        {
            points = new[]
            {
                new
                {
                    id = document.Id.ToString(),
                    vector = embedding,
                    payload = new
                    {
                        title = document.Title,
                        content = document.Content[..Math.Min(500, document.Content.Length)],
                        source = document.Source,
                        documentType = document.DocumentType.ToString(),
                        url = document.Url,
                        date = document.Date?.ToString("yyyy-MM-dd"),
                        tags = document.Tags
                    }
                }
            }
        };

        var response = await httpClient.PutAsJsonAsync(
            $"{_qdrant.Url}/collections/{document.Collection}/points",
            payload, ct);

        response.EnsureSuccessStatusCode();
        logger.LogDebug("Indexed document {Id} in collection {Collection}", document.Id, document.Collection);
    }

    public async Task<ConstitutionArticle?> GetArticleAsync(int articleNumber, CancellationToken ct = default)
    {
        var query = $"Article {articleNumber} of the Constitution of India";
        var results = await SearchCollectionAsync("constitution", await GenerateEmbeddingAsync(query, ct), 1, ct);
        return results.FirstOrDefault()?.Document is { } doc
            ? new ConstitutionArticle(articleNumber, doc.Title, doc.Content)
            : null;
    }

    private async Task<float[]> GenerateEmbeddingAsync(string text, CancellationToken ct)
    {
        var embeddingClient = _openAiClient.GetEmbeddingClient("text-embedding-3-large");
        var result = await embeddingClient.GenerateEmbeddingAsync(text, cancellationToken: ct);
        return result.Value.ToFloats().ToArray();
    }

    private async Task<IList<ScoredDocument>> SearchCollectionAsync(
        string collection, float[] vector, int top, CancellationToken ct)
    {
        var payload = new
        {
            vector,
            limit = top,
            with_payload = true,
            score_threshold = 0.6
        };

        try
        {
            var response = await httpClient.PostAsJsonAsync(
                $"{_qdrant.Url}/collections/{collection}/points/search",
                payload, ct);

            if (!response.IsSuccessStatusCode)
                return [];

            var json = await response.Content.ReadAsStringAsync(ct);
            var doc = JsonSerializer.Deserialize<JsonElement>(json);
            var results = doc.GetProperty("result");

            return results.EnumerateArray().Select(r =>
            {
                var p = r.GetProperty("payload");
                return new ScoredDocument(
                    Score: r.GetProperty("score").GetDouble(),
                    Document: new LegalDocument(
                        Id: Guid.TryParse(r.GetProperty("id").GetString(), out var id) ? id : Guid.NewGuid(),
                        Title: p.TryGetProperty("title", out var t) ? t.GetString() ?? "" : "",
                        Content: p.TryGetProperty("content", out var c) ? c.GetString() ?? "" : "",
                        Source: p.TryGetProperty("source", out var s) ? s.GetString() ?? "" : "",
                        DocumentType: Enum.TryParse<LegalDocumentType>(p.TryGetProperty("documentType", out var dt) ? dt.GetString() : "Act", out var docType) ? docType : LegalDocumentType.Act,
                        Url: p.TryGetProperty("url", out var u) ? u.GetString() : null,
                        Date: null,
                        Collection: collection,
                        Tags: []
                    )
                );
            }).ToList();
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to search collection {Collection}", collection);
            return [];
        }
    }
}

public record LegalSearchQuery(
    string Query,
    SearchScope SearchIn = SearchScope.All,
    int Top = 10,
    string? Language = "en",
    DateOnly? FromDate = null,
    DateOnly? ToDate = null,
    string? CourtName = null
);

[Flags]
public enum SearchScope
{
    Constitution = 1,
    Acts = 2,
    Judgments = 4,
    HighCourtJudgments = 8,
    All = Constitution | Acts | Judgments | HighCourtJudgments
}

public record LegalSearchResult(
    string Query,
    IList<ScoredDocument> Documents,
    int TotalFound,
    SearchScope SearchedIn
);

public record ScoredDocument(double Score, LegalDocument Document);

public record LegalDocument(
    Guid Id,
    string Title,
    string Content,
    string Source,
    LegalDocumentType DocumentType,
    string? Url,
    DateOnly? Date,
    string Collection,
    IList<string> Tags
);

public record ConstitutionArticle(int ArticleNumber, string Title, string Text);

public enum LegalDocumentType { Constitution, Act, SupremeCourtJudgment, HighCourtJudgment, Gazette, Rule }

public class AzureOpenAISettings { public string Endpoint { get; set; } = ""; public string ApiKey { get; set; } = ""; }
public class QdrantSettings { public string Url { get; set; } = "http://localhost:6333"; }
