using Azure.Messaging.ServiceBus;
using System.Text.Json;

namespace NyayaOne.EDiscoveryWorker.Workers;

/// <summary>
/// Background worker that processes eDiscovery documents:
/// 1. Picks up from evidence-analysis queue
/// 2. Calls OCR service for text extraction
/// 3. Calls RAG service for AI classification and scoring
/// 4. Updates Elasticsearch index
/// 5. Updates PostgreSQL with results
/// 6. Publishes ai-insights event
/// </summary>
public class DocumentProcessingWorker : BackgroundService
{
    private readonly ServiceBusProcessor    _processor;
    private readonly IDocumentPipeline      _pipeline;
    private readonly ILogger<DocumentProcessingWorker> _logger;

    public DocumentProcessingWorker(
        ServiceBusClient client,
        IDocumentPipeline pipeline,
        ILogger<DocumentProcessingWorker> logger)
    {
        _processor = client.CreateProcessor("evidence-analysis", new ServiceBusProcessorOptions
        {
            MaxConcurrentCalls   = 8,
            AutoCompleteMessages = false,
            PrefetchCount        = 16,
        });
        _pipeline = pipeline;
        _logger   = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _processor.ProcessMessageAsync += ProcessMessage;
        _processor.ProcessErrorAsync   += HandleError;

        await _processor.StartProcessingAsync(stoppingToken);

        try { await Task.Delay(Timeout.Infinite, stoppingToken); }
        catch (OperationCanceledException) { }
        finally { await _processor.StopProcessingAsync(); }
    }

    private async Task ProcessMessage(ProcessMessageEventArgs args)
    {
        var body = args.Message.Body.ToString();
        DocumentAnalysisMessage? message;

        try
        {
            message = JsonSerializer.Deserialize<DocumentAnalysisMessage>(body,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (message is null)
            {
                await args.DeadLetterMessageAsync(args.Message, "DeserializationFailed", body);
                return;
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to deserialize message: {Body}", body);
            await args.DeadLetterMessageAsync(args.Message, "DeserializationFailed", ex.Message);
            return;
        }

        _logger.LogInformation("Processing evidence {EvidenceId} type={Type}",
            message.EvidenceId, message.Type);

        try
        {
            await _pipeline.ProcessAsync(message, args.CancellationToken);
            await args.CompleteMessageAsync(args.Message);
            _logger.LogInformation("Evidence {EvidenceId} processed successfully", message.EvidenceId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to process evidence {EvidenceId}", message.EvidenceId);

            // Retry up to 3 times via Service Bus delivery count
            if (args.Message.DeliveryCount >= 3)
                await args.DeadLetterMessageAsync(args.Message, "MaxRetriesExceeded", ex.Message);
            else
                await args.AbandonMessageAsync(args.Message);
        }
    }

    private Task HandleError(ProcessErrorEventArgs args)
    {
        _logger.LogError(args.Exception, "ServiceBus processor error: {Source}", args.EntityPath);
        return Task.CompletedTask;
    }

    public override async Task StopAsync(CancellationToken ct)
    {
        await _processor.DisposeAsync();
        await base.StopAsync(ct);
    }
}

// ─── Document Pipeline ────────────────────────────────────────────────────────

public interface IDocumentPipeline
{
    Task ProcessAsync(DocumentAnalysisMessage message, CancellationToken ct);
}

public class DocumentPipeline : IDocumentPipeline
{
    private readonly IOcrService            _ocr;
    private readonly IAiAnalysisClient      _ai;
    private readonly IElasticsearchService  _elastic;
    private readonly IEvidenceUpdater       _evidenceUpdater;
    private readonly IEventBus              _bus;
    private readonly ILogger<DocumentPipeline> _logger;

    public DocumentPipeline(
        IOcrService ocr, IAiAnalysisClient ai,
        IElasticsearchService elastic, IEvidenceUpdater evidenceUpdater,
        IEventBus bus, ILogger<DocumentPipeline> logger)
    {
        _ocr             = ocr;
        _ai              = ai;
        _elastic         = elastic;
        _evidenceUpdater = evidenceUpdater;
        _bus             = bus;
        _logger          = logger;
    }

    public async Task ProcessAsync(DocumentAnalysisMessage msg, CancellationToken ct)
    {
        // Step 1: OCR text extraction
        _logger.LogDebug("Step 1/4: OCR extraction for {Id}", msg.EvidenceId);
        var ocrResult = await _ocr.ExtractTextAsync(msg.BlobUrl, msg.ContentType, ct);

        // Step 2: AI classification and relevance scoring
        _logger.LogDebug("Step 2/4: AI analysis for {Id}", msg.EvidenceId);
        var aiResult = await _ai.AnalyzeDocumentAsync(new DocumentAnalysisRequest
        {
            EvidenceId   = msg.EvidenceId,
            TenantId     = msg.TenantId,
            CaseId       = msg.CaseId,
            OcrText      = ocrResult.Text,
            DocumentType = msg.Type,
            Metadata     = ocrResult.Metadata,
        }, ct);

        // Step 3: Index in Elasticsearch for full-text search
        _logger.LogDebug("Step 3/4: Elasticsearch indexing for {Id}", msg.EvidenceId);
        await _elastic.IndexDocumentAsync(new ElasticDocument
        {
            Id            = msg.EvidenceId,
            TenantId      = msg.TenantId,
            CaseId        = msg.CaseId,
            Content       = ocrResult.Text,
            Classification= aiResult.Classification,
            RelevanceScore= aiResult.RelevanceScore,
            PrivilegeScore= aiResult.PrivilegeScore,
            Tags          = aiResult.Tags,
            IndexedAt     = DateTime.UtcNow,
        }, ct);

        // Step 4: Update evidence record in PostgreSQL
        _logger.LogDebug("Step 4/4: Updating evidence record for {Id}", msg.EvidenceId);
        await _evidenceUpdater.UpdateAnalysisResultsAsync(msg.EvidenceId, msg.TenantId, new AnalysisResults
        {
            OcrText           = ocrResult.Text,
            Summary           = aiResult.Summary,
            Classification    = aiResult.Classification,
            ConfidenceScore   = aiResult.ConfidenceScore,
            Tags              = aiResult.Tags,
        }, ct);

        // Publish ai-insights event for real-time notification
        await _bus.PublishAsync("ai-insights", new
        {
            EvidenceId      = msg.EvidenceId,
            CaseId          = msg.CaseId,
            TenantId        = msg.TenantId,
            Classification  = aiResult.Classification,
            RelevanceScore  = aiResult.RelevanceScore,
            KeyFindings     = aiResult.KeyFindings,
        }, ct);
    }
}

// ─── Supporting types ─────────────────────────────────────────────────────────

public record DocumentAnalysisMessage(
    Guid   EvidenceId,
    Guid   CaseId,
    string TenantId,
    string BlobUrl,
    string ContentType,
    string Type
);

public record DocumentAnalysisRequest
{
    public Guid   EvidenceId   { get; init; }
    public string TenantId     { get; init; } = string.Empty;
    public Guid   CaseId       { get; init; }
    public string OcrText      { get; init; } = string.Empty;
    public string DocumentType { get; init; } = string.Empty;
    public Dictionary<string, string> Metadata { get; init; } = new();
}

public record OcrResult(string Text, Dictionary<string, string> Metadata, double Confidence);

public record AiAnalysisResult(
    string       Summary,
    string       Classification,
    double       RelevanceScore,
    double       PrivilegeScore,
    double       ConfidenceScore,
    List<string> Tags,
    List<string> KeyFindings
);

public record ElasticDocument
{
    public Guid     Id             { get; init; }
    public string   TenantId       { get; init; } = string.Empty;
    public Guid     CaseId         { get; init; }
    public string   Content        { get; init; } = string.Empty;
    public string   Classification { get; init; } = string.Empty;
    public double   RelevanceScore { get; init; }
    public double   PrivilegeScore { get; init; }
    public List<string> Tags       { get; init; } = new();
    public DateTime IndexedAt      { get; init; }
}

public record AnalysisResults
{
    public string   OcrText         { get; init; } = string.Empty;
    public string   Summary         { get; init; } = string.Empty;
    public string   Classification  { get; init; } = string.Empty;
    public double   ConfidenceScore { get; init; }
    public List<string> Tags        { get; init; } = new();
}

// Interfaces
public interface IOcrService            { Task<OcrResult> ExtractTextAsync(string blobUrl, string contentType, CancellationToken ct); }
public interface IAiAnalysisClient      { Task<AiAnalysisResult> AnalyzeDocumentAsync(DocumentAnalysisRequest req, CancellationToken ct); }
public interface IElasticsearchService  { Task IndexDocumentAsync(ElasticDocument doc, CancellationToken ct); }
public interface IEvidenceUpdater       { Task UpdateAnalysisResultsAsync(Guid evidenceId, string tenantId, AnalysisResults results, CancellationToken ct); }
public interface IEventBus              { Task PublishAsync(string topic, object message, CancellationToken ct); }
