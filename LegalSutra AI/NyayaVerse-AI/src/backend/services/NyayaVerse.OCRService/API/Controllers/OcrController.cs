using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaVerse.OCRService.Application.Services;

namespace NyayaVerse.OCRService.API.Controllers;

[ApiController]
[Route("api/v1/ocr")]
[Authorize]
[Produces("application/json")]
public class OcrController(IOcrService ocrService) : ControllerBase
{
    /// <summary>Extract text from an uploaded document (PDF, image)</summary>
    [HttpPost("extract")]
    [RequestSizeLimit(50_000_000)]
    [ProducesResponseType(typeof(OcrResult), 200)]
    public async Task<IActionResult> ExtractText(IFormFile file, CancellationToken ct)
    {
        if (file.Length == 0)
            return BadRequest("File is empty.");

        var allowedTypes = new[] { "application/pdf", "image/jpeg", "image/png", "image/tiff" };
        if (!allowedTypes.Contains(file.ContentType))
            return BadRequest("Unsupported file type. Allowed: PDF, JPEG, PNG, TIFF");

        using var stream = file.OpenReadStream();
        var result = await ocrService.ExtractTextAsync(stream, file.ContentType, ct);
        return Ok(result);
    }

    /// <summary>Extract structured data from a legal document</summary>
    [HttpPost("legal-document")]
    [RequestSizeLimit(50_000_000)]
    [ProducesResponseType(typeof(LegalDocumentOcrResult), 200)]
    public async Task<IActionResult> ExtractLegalDocument(
        IFormFile file,
        [FromQuery] string documentType = "general",
        CancellationToken ct = default)
    {
        if (file.Length == 0)
            return BadRequest("File is empty.");

        using var stream = file.OpenReadStream();
        var result = await ocrService.ExtractLegalDocumentAsync(stream, documentType, ct);
        return Ok(result);
    }

    /// <summary>Detect signatures in a document</summary>
    [HttpPost("detect-signatures")]
    [RequestSizeLimit(20_000_000)]
    [ProducesResponseType(typeof(SignatureDetectionResult), 200)]
    public async Task<IActionResult> DetectSignatures(IFormFile file, CancellationToken ct)
    {
        using var stream = file.OpenReadStream();
        var result = await ocrService.DetectSignaturesAsync(stream, ct);
        return Ok(result);
    }
}
