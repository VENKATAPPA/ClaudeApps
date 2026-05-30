using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NyayaVerse.AuditService.Infrastructure.Data;
using System.Security.Claims;

namespace NyayaVerse.AuditService.API.Controllers;

[ApiController]
[Route("api/v1/audit")]
[Authorize(Roles = "SystemAdmin")]
[Produces("application/json")]
public class AuditController(AuditDbContext db) : ControllerBase
{
    /// <summary>Get audit logs with filtering and pagination</summary>
    [HttpGet("logs")]
    public async Task<IActionResult> GetAuditLogs(
        [FromQuery] Guid? userId = null,
        [FromQuery] string? action = null,
        [FromQuery] string? resource = null,
        [FromQuery] DateTime? from = null,
        [FromQuery] DateTime? to = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        CancellationToken ct = default)
    {
        var query = db.AuditLogs.AsQueryable();
        if (userId.HasValue) query = query.Where(a => a.UserId == userId.Value);
        if (!string.IsNullOrEmpty(action)) query = query.Where(a => a.Action.Contains(action));
        if (!string.IsNullOrEmpty(resource)) query = query.Where(a => a.ResourceType.Contains(resource));
        if (from.HasValue) query = query.Where(a => a.OccurredAt >= from.Value);
        if (to.HasValue) query = query.Where(a => a.OccurredAt <= to.Value);

        var total = await query.CountAsync(ct);
        var logs = await query
            .OrderByDescending(a => a.OccurredAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return Ok(new { total, page, pageSize, logs });
    }

    /// <summary>Get security events (failed logins, unauthorized access)</summary>
    [HttpGet("security-events")]
    public async Task<IActionResult> GetSecurityEvents(
        [FromQuery] int days = 7,
        CancellationToken ct = default)
    {
        var since = DateTime.UtcNow.AddDays(-days);
        var events = await db.SecurityEvents
            .Where(e => e.OccurredAt >= since)
            .OrderByDescending(e => e.OccurredAt)
            .Take(500)
            .ToListAsync(ct);
        return Ok(events);
    }
}
