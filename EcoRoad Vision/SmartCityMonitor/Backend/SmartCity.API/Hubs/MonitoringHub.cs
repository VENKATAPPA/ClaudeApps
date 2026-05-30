using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using SmartCity.Application.Interfaces;

namespace SmartCity.API.Hubs;

[Authorize]
public class MonitoringHub : Hub, IRealtimeHub
{
    private readonly ILogger<MonitoringHub> _logger;

    public MonitoringHub(ILogger<MonitoringHub> logger) => _logger = logger;

    public override async Task OnConnectedAsync()
    {
        var userId = Context.UserIdentifier;
        _logger.LogInformation("Client connected: {ConnectionId} User: {UserId}",
            Context.ConnectionId, userId);

        // Add to role-based group
        var role = Context.User?.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        if (!string.IsNullOrEmpty(role))
            await Groups.AddToGroupAsync(Context.ConnectionId, $"role_{role}");

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }

    public async Task JoinWardGroup(string wardName)
        => await Groups.AddToGroupAsync(Context.ConnectionId, $"ward_{wardName}");

    public async Task LeaveWardGroup(string wardName)
        => await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"ward_{wardName}");

    // IRealtimeHub implementations (called from services)
    public async Task BroadcastIssueCreatedAsync(object issue)
        => await Clients.All.SendAsync("IssueCreated", issue);

    public async Task BroadcastIssueUpdatedAsync(object issue)
        => await Clients.All.SendAsync("IssueUpdated", issue);

    public async Task SendToUserAsync(string userId, string eventName, object data)
        => await Clients.User(userId).SendAsync(eventName, data);

    public async Task BroadcastToWardAsync(string wardName, string eventName, object data)
        => await Clients.Group($"ward_{wardName}").SendAsync(eventName, data);
}
