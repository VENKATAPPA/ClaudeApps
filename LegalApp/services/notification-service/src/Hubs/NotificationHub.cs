using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace NyayaOne.NotificationService.Hubs;

[Authorize]
public class NotificationHub : Hub
{
    private readonly ILogger<NotificationHub> _logger;

    public NotificationHub(ILogger<NotificationHub> logger) => _logger = logger;

    public override async Task OnConnectedAsync()
    {
        var userId   = Context.UserIdentifier;
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;

        if (tenantId is not null)
        {
            // Each tenant gets its own group for broadcast
            await Groups.AddToGroupAsync(Context.ConnectionId, $"tenant:{tenantId}");
        }

        _logger.LogInformation("SignalR connected: {User} tenant={Tenant}", userId, tenantId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        if (tenantId is not null)
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"tenant:{tenantId}");

        await base.OnDisconnectedAsync(exception);
    }

    // Client can subscribe to a specific case's real-time updates
    public async Task SubscribeToCase(string caseId)
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        await Groups.AddToGroupAsync(Context.ConnectionId, $"case:{tenantId}:{caseId}");
    }

    public async Task UnsubscribeFromCase(string caseId)
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"case:{tenantId}:{caseId}");
    }
}
