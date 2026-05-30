using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaVerse.LegalSearchService.Application.Services;

namespace NyayaVerse.LegalSearchService.API.Controllers;

[ApiController]
[Route("api/v1/search")]
[Authorize]
[Produces("application/json")]
public class LegalSearchController(ILegalSearchService searchService) : ControllerBase
{
    /// <summary>Semantic search across all legal documents</summary>
    [HttpGet]
    [ProducesResponseType(typeof(LegalSearchResult), 200)]
    public async Task<IActionResult> Search(
        [FromQuery] string q,
        [FromQuery] SearchScope scope = SearchScope.All,
        [FromQuery] int top = 10,
        [FromQuery] string? lang = "en",
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(q))
            return BadRequest("Query is required.");

        var result = await searchService.SearchAsync(
            new LegalSearchQuery(q, scope, top, lang), ct);
        return Ok(result);
    }

    /// <summary>Get Constitution of India article by number</summary>
    [HttpGet("constitution/article/{articleNumber:int}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(ConstitutionArticle), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetArticle(int articleNumber, CancellationToken ct)
    {
        var article = await searchService.GetArticleAsync(articleNumber, ct);
        return article is not null ? Ok(article) : NotFound($"Article {articleNumber} not found.");
    }

    /// <summary>Find similar legal documents</summary>
    [HttpPost("similar")]
    [ProducesResponseType(typeof(IList<LegalDocument>), 200)]
    public async Task<IActionResult> FindSimilar([FromBody] SimilarityRequest request, CancellationToken ct)
    {
        var docs = await searchService.GetSimilarDocumentsAsync(
            request.Text, request.Collection, request.Top, ct);
        return Ok(docs);
    }

    /// <summary>Index a legal document (Admin only)</summary>
    [HttpPost("index")]
    [Authorize(Roles = "SystemAdmin")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> IndexDocument([FromBody] LegalDocument document, CancellationToken ct)
    {
        await searchService.IndexDocumentAsync(document, ct);
        return NoContent();
    }
}

public record SimilarityRequest(string Text, string Collection, int Top = 5);
