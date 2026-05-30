using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaVerse.AIChatService.Application.Services;
using System.Security.Claims;

namespace NyayaVerse.AIChatService.API.Controllers;

[ApiController]
[Route("api/v1/chat")]
[Authorize]
[Produces("application/json")]
public class ChatController(ILegalAIService aiService, ILogger<ChatController> logger) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? Guid.Empty.ToString());
    private string Language => User.FindFirst("language")?.Value ?? "en";

    /// <summary>Send a legal query and get AI response</summary>
    [HttpPost("send")]
    [ProducesResponseType(typeof(LegalAIResponse), 200)]
    public async Task<IActionResult> SendMessage([FromBody] SendMessageRequest request, CancellationToken ct)
    {
        var chatRequest = new LegalChatRequest(
            request.Query,
            request.Language ?? Language,
            request.History ?? [],
            request.CaseContext,
            request.SessionId ?? Guid.NewGuid(),
            UserId
        );

        var response = await aiService.ChatAsync(chatRequest, ct);
        return Ok(response);
    }

    /// <summary>Stream AI response tokens for real-time display</summary>
    [HttpPost("stream")]
    public async Task StreamMessage([FromBody] SendMessageRequest request, CancellationToken ct)
    {
        Response.Headers.ContentType = "text/event-stream";
        Response.Headers.CacheControl = "no-cache";
        Response.Headers.Connection = "keep-alive";

        var chatRequest = new LegalChatRequest(
            request.Query,
            request.Language ?? Language,
            request.History ?? [],
            request.CaseContext,
            request.SessionId ?? Guid.NewGuid(),
            UserId
        );

        await foreach (var token in aiService.StreamChatAsync(chatRequest, ct))
        {
            await Response.WriteAsync($"data: {token}\n\n", ct);
            await Response.Body.FlushAsync(ct);
        }

        await Response.WriteAsync("data: [DONE]\n\n", ct);
    }

    /// <summary>Draft legal documents (bail application, legal notice, FIR, contract)</summary>
    [HttpPost("draft")]
    [ProducesResponseType(typeof(object), 200)]
    public async Task<IActionResult> DraftDocument([FromBody] DocumentDraftRequest request, CancellationToken ct)
    {
        var content = await aiService.DraftDocumentAsync(request, ct);
        return Ok(new { content, documentType = request.DocumentType });
    }

    /// <summary>Explain a specific law section in plain language</summary>
    [HttpGet("explain-law")]
    [ProducesResponseType(typeof(object), 200)]
    public async Task<IActionResult> ExplainLaw([FromQuery] string section, [FromQuery] string? lang, CancellationToken ct)
    {
        var explanation = await aiService.ExplainLawAsync(section, lang ?? Language, ct);
        return Ok(new { section, explanation, language = lang ?? Language });
    }
}

public record SendMessageRequest(
    string Query,
    string? Language,
    IList<ChatHistoryItem>? History,
    string? CaseContext,
    Guid? SessionId
);
