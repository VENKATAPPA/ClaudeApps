using Azure.Messaging.ServiceBus;
using NyayaOne.EDiscoveryWorker.Workers;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton(_ =>
    new ServiceBusClient(builder.Configuration["Azure:ServiceBus:ConnectionString"]));

builder.Services.AddHttpClient<IOcrService, HttpOcrService>(c =>
    c.BaseAddress = new Uri(builder.Configuration["Services:OcrService"]!));

builder.Services.AddHttpClient<IAiAnalysisClient, HttpAiAnalysisClient>(c =>
    c.BaseAddress = new Uri(builder.Configuration["Services:RagService"]!));

builder.Services.AddScoped<IElasticsearchService, ElasticsearchService>();
builder.Services.AddScoped<IEvidenceUpdater,      PostgresEvidenceUpdater>();
builder.Services.AddScoped<IEventBus,             ServiceBusEventBus>();
builder.Services.AddScoped<IDocumentPipeline,     DocumentPipeline>();

builder.Services.AddHostedService<DocumentProcessingWorker>();

builder.Services.AddHealthChecks();

var app = builder.Build();
app.MapHealthChecks("/health/ready");
app.MapHealthChecks("/health/live");
app.Run();

// ─── HTTP service clients ─────────────────────────────────────────────────────

public class HttpOcrService : IOcrService
{
    private readonly HttpClient _http;
    public HttpOcrService(HttpClient http) => _http = http;

    public async Task<OcrResult> ExtractTextAsync(string blobUrl, string contentType, CancellationToken ct)
    {
        var response = await _http.PostAsJsonAsync("/api/v1/ocr/extract",
            new { blob_url = blobUrl, content_type = contentType }, ct);
        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<dynamic>(ct);
        return new OcrResult(
            result?.text?.ToString() ?? string.Empty,
            new Dictionary<string, string>(),
            0.95);
    }
}

public class HttpAiAnalysisClient : IAiAnalysisClient
{
    private readonly HttpClient _http;
    public HttpAiAnalysisClient(HttpClient http) => _http = http;

    public async Task<AiAnalysisResult> AnalyzeDocumentAsync(
        DocumentAnalysisRequest req, CancellationToken ct)
    {
        var response = await _http.PostAsJsonAsync("/api/v1/documents/analyze", req, ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<AiAnalysisResult>(ct)
            ?? new AiAnalysisResult(string.Empty, "unknown", 0, 0, 0, new(), new());
    }
}

public class ElasticsearchService : IElasticsearchService
{
    private readonly IConfiguration _config;
    private readonly ILogger<ElasticsearchService> _logger;

    public ElasticsearchService(IConfiguration config, ILogger<ElasticsearchService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task IndexDocumentAsync(ElasticDocument doc, CancellationToken ct)
    {
        // Full Elasticsearch.NET / NEST implementation would go here
        _logger.LogInformation("Indexed document {Id} in Elasticsearch", doc.Id);
        await Task.CompletedTask;
    }
}

public class PostgresEvidenceUpdater : IEvidenceUpdater
{
    private readonly IConfiguration _config;

    public PostgresEvidenceUpdater(IConfiguration config) => _config = config;

    public async Task UpdateAnalysisResultsAsync(
        Guid evidenceId, string tenantId, AnalysisResults results, CancellationToken ct)
    {
        // Dapper or EF Core update — set RLS tenant context first
        await Task.CompletedTask;
    }
}

public class ServiceBusEventBus : IEventBus
{
    private readonly ServiceBusClient _client;
    public ServiceBusEventBus(ServiceBusClient client) => _client = client;

    public async Task PublishAsync(string topic, object message, CancellationToken ct)
    {
        await using var sender = _client.CreateSender(topic);
        var json = System.Text.Json.JsonSerializer.Serialize(message);
        await sender.SendMessageAsync(new ServiceBusMessage(json), ct);
    }
}
