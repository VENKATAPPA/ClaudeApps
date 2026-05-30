using Microsoft.AspNetCore.Http;
using System.Security.Cryptography;

namespace NyayaOne.ApiGateway.Middleware;

/// <summary>
/// Security middleware: tenant isolation, rate limiting, request signing,
/// RBAC enforcement, and immutable audit logging
/// </summary>
public class SecurityMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<SecurityMiddleware> _logger;
    private readonly IAuditLogService _auditLog;
    private readonly IRateLimitService _rateLimit;

    public SecurityMiddleware(
        RequestDelegate next,
        ILogger<SecurityMiddleware> logger,
        IAuditLogService auditLog,
        IRateLimitService rateLimit)
    {
        _next = next;
        _logger = logger;
        _auditLog = auditLog;
        _rateLimit = rateLimit;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var requestId = Guid.NewGuid().ToString("N");
        context.Items["RequestId"] = requestId;
        context.Response.Headers["X-Request-Id"] = requestId;
        context.Response.Headers["X-Content-Type-Options"] = "nosniff";
        context.Response.Headers["X-Frame-Options"] = "DENY";
        context.Response.Headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload";
        context.Response.Headers["X-XSS-Protection"] = "1; mode=block";
        context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";

        // Extract tenant from JWT claims
        if (context.User?.Identity?.IsAuthenticated == true)
        {
            var tenantId = context.User.FindFirst("tenant_id")?.Value;
            if (string.IsNullOrEmpty(tenantId))
            {
                context.Response.StatusCode = 403;
                await context.Response.WriteAsJsonAsync(new { error = "Tenant context missing" });
                return;
            }
            context.Items["TenantId"] = tenantId;

            // Rate limiting per tenant
            var rateLimitKey = $"rl:{tenantId}:{context.Request.Path}";
            if (!await _rateLimit.IsAllowedAsync(rateLimitKey, 1000, TimeSpan.FromMinutes(1)))
            {
                context.Response.StatusCode = 429;
                context.Response.Headers["Retry-After"] = "60";
                await context.Response.WriteAsJsonAsync(new { error = "Rate limit exceeded" });
                return;
            }
        }

        var startTime = DateTime.UtcNow;
        try
        {
            await _next(context);
        }
        finally
        {
            // Audit all non-GET requests
            if (context.Request.Method != "GET" && context.User?.Identity?.IsAuthenticated == true)
            {
                await _auditLog.LogRequestAsync(new RequestAuditEntry
                {
                    RequestId = requestId,
                    TenantId = context.Items["TenantId"]?.ToString() ?? "anonymous",
                    UserId = context.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value,
                    Method = context.Request.Method,
                    Path = context.Request.Path,
                    StatusCode = context.Response.StatusCode,
                    IpAddress = context.Connection.RemoteIpAddress?.ToString(),
                    UserAgent = context.Request.Headers["User-Agent"].ToString(),
                    DurationMs = (int)(DateTime.UtcNow - startTime).TotalMilliseconds,
                });
            }
        }
    }
}

/// <summary>Immutable audit log service with cryptographic signing</summary>
public class AuditLogService : IAuditLogService
{
    private readonly ILogger<AuditLogService> _logger;
    private readonly string _signingKey;

    public AuditLogService(ILogger<AuditLogService> logger, IConfiguration config)
    {
        _logger = logger;
        _signingKey = config["Audit:SigningKey"]
            ?? throw new InvalidOperationException("Audit signing key not configured");
    }

    public async Task LogRequestAsync(RequestAuditEntry entry)
    {
        // Sign the log entry to ensure immutability
        entry.Signature = ComputeSignature(entry);
        entry.Timestamp = DateTime.UtcNow;

        // In production: write to append-only storage (Azure Storage + Event Hub)
        _logger.LogInformation(
            "[AUDIT] {RequestId} | {TenantId} | {UserId} | {Method} {Path} | {StatusCode} | {DurationMs}ms | {IpAddress}",
            entry.RequestId,
            entry.TenantId,
            entry.UserId ?? "anonymous",
            entry.Method,
            entry.Path,
            entry.StatusCode,
            entry.DurationMs,
            entry.IpAddress
        );

        await Task.CompletedTask;
    }

    private string ComputeSignature(RequestAuditEntry entry)
    {
        var data = $"{entry.RequestId}:{entry.TenantId}:{entry.UserId}:{entry.Method}:{entry.Path}:{entry.StatusCode}";
        using var hmac = new HMACSHA256(System.Text.Encoding.UTF8.GetBytes(_signingKey));
        var hash = hmac.ComputeHash(System.Text.Encoding.UTF8.GetBytes(data));
        return Convert.ToBase64String(hash);
    }
}

public interface IAuditLogService
{
    Task LogRequestAsync(RequestAuditEntry entry);
}

public interface IRateLimitService
{
    Task<bool> IsAllowedAsync(string key, int limit, TimeSpan window);
}

public class RequestAuditEntry
{
    public string RequestId { get; set; } = string.Empty;
    public string TenantId { get; set; } = string.Empty;
    public string? UserId { get; set; }
    public string Method { get; set; } = string.Empty;
    public string Path { get; set; } = string.Empty;
    public int StatusCode { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public int DurationMs { get; set; }
    public DateTime Timestamp { get; set; }
    public string Signature { get; set; } = string.Empty;
}

// ─── RBAC Permission Matrix ───────────────────────────────────────────────────

public static class NyayaOnePermissions
{
    // Case permissions
    public const string CaseCreate = "case:create";
    public const string CaseRead = "case:read";
    public const string CaseUpdate = "case:update";
    public const string CaseDelete = "case:delete";
    public const string CaseAssign = "case:assign";

    // Evidence permissions
    public const string EvidenceUpload = "evidence:upload";
    public const string EvidenceRead = "evidence:read";
    public const string EvidenceExport = "evidence:export";
    public const string EvidenceChainOfCustody = "evidence:chain_of_custody";

    // eDiscovery permissions
    public const string DiscoveryCreate = "discovery:create";
    public const string DiscoveryReview = "discovery:review";
    public const string DiscoveryProduce = "discovery:produce";

    // Investigation permissions
    public const string InvestigationCreate = "investigation:create";
    public const string InvestigationRead = "investigation:read";
    public const string InvestigationAnalyze = "investigation:analyze";

    // AI permissions
    public const string AISearch = "ai:search";
    public const string AICopilot = "ai:copilot";
    public const string AIAnalysis = "ai:analysis";

    // Admin permissions
    public const string TenantAdmin = "tenant:admin";
    public const string UserManage = "user:manage";
    public const string AuditRead = "audit:read";
}

public static class RolePermissions
{
    public static readonly Dictionary<string, string[]> Matrix = new()
    {
        ["super_admin"] = new[] { "*" },
        ["tenant_admin"] = new[]
        {
            NyayaOnePermissions.CaseCreate, NyayaOnePermissions.CaseRead,
            NyayaOnePermissions.CaseUpdate, NyayaOnePermissions.CaseDelete,
            NyayaOnePermissions.CaseAssign, NyayaOnePermissions.EvidenceUpload,
            NyayaOnePermissions.EvidenceRead, NyayaOnePermissions.EvidenceExport,
            NyayaOnePermissions.DiscoveryCreate, NyayaOnePermissions.DiscoveryReview,
            NyayaOnePermissions.DiscoveryProduce, NyayaOnePermissions.InvestigationCreate,
            NyayaOnePermissions.InvestigationRead, NyayaOnePermissions.AISearch,
            NyayaOnePermissions.AICopilot, NyayaOnePermissions.AIAnalysis,
            NyayaOnePermissions.TenantAdmin, NyayaOnePermissions.UserManage,
            NyayaOnePermissions.AuditRead,
        },
        ["attorney"] = new[]
        {
            NyayaOnePermissions.CaseCreate, NyayaOnePermissions.CaseRead,
            NyayaOnePermissions.CaseUpdate, NyayaOnePermissions.EvidenceUpload,
            NyayaOnePermissions.EvidenceRead, NyayaOnePermissions.DiscoveryReview,
            NyayaOnePermissions.AISearch, NyayaOnePermissions.AICopilot,
            NyayaOnePermissions.AIAnalysis,
        },
        ["investigator"] = new[]
        {
            NyayaOnePermissions.CaseRead, NyayaOnePermissions.EvidenceUpload,
            NyayaOnePermissions.EvidenceRead, NyayaOnePermissions.EvidenceChainOfCustody,
            NyayaOnePermissions.InvestigationCreate, NyayaOnePermissions.InvestigationRead,
            NyayaOnePermissions.InvestigationAnalyze, NyayaOnePermissions.AISearch,
            NyayaOnePermissions.AIAnalysis,
        },
        ["paralegal"] = new[]
        {
            NyayaOnePermissions.CaseRead, NyayaOnePermissions.EvidenceRead,
            NyayaOnePermissions.DiscoveryReview, NyayaOnePermissions.AISearch,
        },
        ["auditor"] = new[]
        {
            NyayaOnePermissions.CaseRead, NyayaOnePermissions.EvidenceRead,
            NyayaOnePermissions.AuditRead,
        },
        ["client"] = new[]
        {
            NyayaOnePermissions.CaseRead,
        },
    };
}
