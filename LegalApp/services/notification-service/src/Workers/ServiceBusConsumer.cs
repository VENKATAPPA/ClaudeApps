using Azure.Messaging.ServiceBus;
using Microsoft.AspNetCore.SignalR;
using NyayaOne.NotificationService.Hubs;
using System.Text.Json;

namespace NyayaOne.NotificationService.Workers;

/// <summary>
/// Consumes Azure Service Bus topics and fans out real-time notifications
/// to connected clients via SignalR.
/// </summary>
public class ServiceBusConsumer : BackgroundService
{
    private readonly ServiceBusClient              _client;
    private readonly IHubContext<NotificationHub>  _hub;
    private readonly ILogger<ServiceBusConsumer>   _logger;
    private readonly IConfiguration                _config;

    public ServiceBusConsumer(
        ServiceBusClient client,
        IHubContext<NotificationHub> hub,
        ILogger<ServiceBusConsumer> logger,
        IConfiguration config)
    {
        _client = client;
        _hub    = hub;
        _logger = logger;
        _config = config;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var processors = new[]
        {
            CreateProcessor("case-events",       "notification-sub",  HandleCaseEvent),
            CreateProcessor("evidence-analysis", "notification-sub",  HandleEvidenceEvent),
            CreateProcessor("ai-insights",       "notification-sub",  HandleAiInsight),
            CreateProcessor("compliance-events", "notification-sub",  HandleComplianceEvent),
        };

        await Task.WhenAll(processors.Select(p => p.StartProcessingAsync(stoppingToken)));

        try { await Task.Delay(Timeout.Infinite, stoppingToken); }
        catch (OperationCanceledException) { }
        finally
        {
            await Task.WhenAll(processors.Select(p => p.StopProcessingAsync()));
            await Task.WhenAll(processors.Select(p => p.DisposeAsync().AsTask()));
        }
    }

    private ServiceBusProcessor CreateProcessor(
        string topic, string subscription,
        Func<ProcessMessageEventArgs, Task> handler)
    {
        var processor = _client.CreateProcessor(topic, subscription, new ServiceBusProcessorOptions
        {
            MaxConcurrentCalls    = 4,
            AutoCompleteMessages  = false,
            PrefetchCount         = 10,
        });

        processor.ProcessMessageAsync += handler;
        processor.ProcessErrorAsync   += HandleError;
        return processor;
    }

    // ─── Case Events ──────────────────────────────────────────────────────────

    private async Task HandleCaseEvent(ProcessMessageEventArgs args)
    {
        var body    = args.Message.Body.ToString();
        var payload = JsonSerializer.Deserialize<JsonElement>(body);

        var tenantId = TryGet(payload, "TenantId", "tenantId");
        var caseId   = TryGet(payload, "CaseId",   "caseId");
        var eventType= args.Message.Subject ?? "CaseUpdated";

        var notification = new
        {
            type      = eventType,
            caseId,
            message   = GetCaseMessage(eventType, payload),
            timestamp = DateTime.UtcNow,
            severity  = GetSeverity(eventType),
        };

        // Push to case subscribers
        if (caseId is not null)
            await _hub.Clients.Group($"case:{tenantId}:{caseId}")
                .SendAsync("notification", notification);

        // Push to all tenant users
        if (tenantId is not null)
            await _hub.Clients.Group($"tenant:{tenantId}")
                .SendAsync("notification", notification);

        await args.CompleteMessageAsync(args.Message);
        _logger.LogInformation("Case event dispatched: {Type} case={Case}", eventType, caseId);
    }

    // ─── Evidence Events ──────────────────────────────────────────────────────

    private async Task HandleEvidenceEvent(ProcessMessageEventArgs args)
    {
        var body     = args.Message.Body.ToString();
        var payload  = JsonSerializer.Deserialize<JsonElement>(body);
        var tenantId = TryGet(payload, "TenantId", "tenantId");
        var eventType= args.Message.Subject ?? "EvidenceUpdated";

        // CRITICAL: Evidence tampering must reach all tenant users instantly
        var isTampering = eventType == "EvidenceTamperingDetectedEvent";
        var severity    = isTampering ? "critical" : "info";

        var notification = new
        {
            type      = eventType,
            evidenceId= TryGet(payload, "EvidenceId", "evidenceId"),
            message   = isTampering
                ? "CRITICAL: Evidence hash mismatch detected — possible tampering!"
                : "Evidence processing update",
            timestamp = DateTime.UtcNow,
            severity,
        };

        if (tenantId is not null)
            await _hub.Clients.Group($"tenant:{tenantId}")
                .SendAsync("notification", notification);

        await args.CompleteMessageAsync(args.Message);
    }

    // ─── AI Insights ──────────────────────────────────────────────────────────

    private async Task HandleAiInsight(ProcessMessageEventArgs args)
    {
        var body     = args.Message.Body.ToString();
        var payload  = JsonSerializer.Deserialize<JsonElement>(body);
        var tenantId = TryGet(payload, "TenantId", "tenantId");
        var userId   = TryGet(payload, "RequestedBy", "requestedBy");

        var notification = new
        {
            type      = "AiInsightReady",
            message   = "AI analysis complete — new insights available",
            caseId    = TryGet(payload, "CaseId", "caseId"),
            timestamp = DateTime.UtcNow,
            severity  = "info",
        };

        // Send only to the requesting user for AI insights
        if (userId is not null)
            await _hub.Clients.User(userId).SendAsync("notification", notification);
        else if (tenantId is not null)
            await _hub.Clients.Group($"tenant:{tenantId}").SendAsync("notification", notification);

        await args.CompleteMessageAsync(args.Message);
    }

    // ─── Compliance Events ────────────────────────────────────────────────────

    private async Task HandleComplianceEvent(ProcessMessageEventArgs args)
    {
        var body     = args.Message.Body.ToString();
        var payload  = JsonSerializer.Deserialize<JsonElement>(body);
        var tenantId = TryGet(payload, "TenantId", "tenantId");
        var eventType= args.Message.Subject ?? "ComplianceEvent";

        var severity = eventType == "ComplianceViolationEvent" ? "warning" : "info";

        var notification = new
        {
            type      = eventType,
            message   = eventType == "ComplianceViolationEvent"
                ? $"Compliance violation detected: {TryGet(payload, "ControlTitle", "controlTitle")}"
                : "Compliance status updated",
            timestamp = DateTime.UtcNow,
            severity,
        };

        if (tenantId is not null)
            await _hub.Clients.Group($"tenant:{tenantId}").SendAsync("notification", notification);

        await args.CompleteMessageAsync(args.Message);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Task HandleError(ProcessErrorEventArgs args)
    {
        _logger.LogError(args.Exception,
            "ServiceBus error on {Source}: {Reason}", args.EntityPath, args.ErrorSource);
        return Task.CompletedTask;
    }

    private static string? TryGet(JsonElement el, params string[] keys)
    {
        foreach (var key in keys)
            if (el.TryGetProperty(key, out var val))
                return val.GetString();
        return null;
    }

    private static string GetCaseMessage(string eventType, JsonElement payload) => eventType switch
    {
        "CaseCreatedDomainEvent"        => "New case created",
        "CaseStatusChangedDomainEvent"  => $"Case status changed to {TryGet(payload, "NewStatus", "newStatus")}",
        "HearingScheduledDomainEvent"   => "New hearing scheduled",
        _                               => "Case updated"
    };

    private static string GetSeverity(string eventType) => eventType switch
    {
        "EvidenceTamperingDetectedEvent" => "critical",
        "AuditLogIngestionFailure"       => "critical",
        "CaseStatusChangedDomainEvent"   => "info",
        _                               => "info"
    };
}
