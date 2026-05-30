using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using NyayaVerse.AIChatService.Application.Services;
using System.Runtime.CompilerServices;

namespace NyayaVerse.AIChatService.API.Hubs;

[Authorize]
public class LegalChatHub(ILegalAIService aiService, ILogger<LegalChatHub> logger) : Hub
{
    public async IAsyncEnumerable<string> StreamChat(
        LegalChatRequest request,
        [EnumeratorCancellation] CancellationToken ct)
    {
        logger.LogInformation("Streaming chat for session {SessionId}", request.SessionId);

        await foreach (var token in aiService.StreamChatAsync(request, ct))
        {
            yield return token;
        }
    }

    public async Task SendMessage(LegalChatRequest request)
    {
        var response = await aiService.ChatAsync(request);
        await Clients.Caller.SendAsync("ReceiveMessage", response);
    }

    public override async Task OnConnectedAsync()
    {
        logger.LogInformation("Client connected: {ConnectionId}", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }
}
