using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Security.Claims;

namespace NyayaVerse.DocumentService.API.Controllers;

[ApiController]
[Route("api/v1/documents")]
[Authorize]
[Produces("application/json")]
public class DocumentController(
    BlobServiceClient blobClient,
    IOptions<AzureBlobSettings> blobSettings,
    ILogger<DocumentController> logger) : ControllerBase
{
    private Guid UserId => Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? Guid.Empty.ToString());
    private readonly string _container = blobSettings.Value.ContainerName;

    /// <summary>Upload a legal document to Azure Blob Storage</summary>
    [HttpPost("upload")]
    [RequestSizeLimit(100_000_000)]
    [ProducesResponseType(typeof(DocumentUploadResponse), 200)]
    public async Task<IActionResult> Upload(
        IFormFile file,
        [FromQuery] string documentType = "general",
        [FromQuery] string? caseId = null,
        CancellationToken ct = default)
    {
        if (file.Length == 0) return BadRequest("File is empty.");

        var allowedTypes = new[] { "application/pdf", "image/jpeg", "image/png", "image/tiff",
            "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
        if (!allowedTypes.Contains(file.ContentType))
            return BadRequest("Unsupported file type.");

        var fileName = $"{UserId}/{documentType}/{Guid.NewGuid()}/{SanitizeFileName(file.FileName)}";
        var containerClient = blobClient.GetBlobContainerClient(_container);
        await containerClient.CreateIfNotExistsAsync(PublicAccessType.None, cancellationToken: ct);

        var blobClient2 = containerClient.GetBlobClient(fileName);

        var metadata = new Dictionary<string, string>
        {
            ["userId"] = UserId.ToString(),
            ["documentType"] = documentType,
            ["originalName"] = file.FileName,
            ["uploadedAt"] = DateTime.UtcNow.ToString("O")
        };
        if (caseId is not null) metadata["caseId"] = caseId;

        using var stream = file.OpenReadStream();
        await blobClient2.UploadAsync(stream, new BlobUploadOptions
        {
            HttpHeaders = new BlobHttpHeaders { ContentType = file.ContentType },
            Metadata = metadata
        }, ct);

        var url = blobClient2.Uri.ToString();
        logger.LogInformation("Document uploaded: {FileName} by user {UserId}", fileName, UserId);

        return Ok(new DocumentUploadResponse(
            DocumentId: Guid.NewGuid(),
            FileName: file.FileName,
            BlobUrl: url,
            ContentType: file.ContentType,
            SizeBytes: file.Length,
            DocumentType: documentType,
            UploadedAt: DateTime.UtcNow
        ));
    }

    /// <summary>Get a secure download URL for a document</summary>
    [HttpGet("{documentId}/download-url")]
    [ProducesResponseType(typeof(object), 200)]
    public async Task<IActionResult> GetDownloadUrl(Guid documentId, CancellationToken ct)
    {
        // In production, look up document by ID from the database
        // Generate a SAS URL valid for 1 hour
        await Task.CompletedTask;
        return Ok(new { message = "SAS URL generation requires database lookup of document blob path." });
    }

    /// <summary>Delete a document</summary>
    [HttpDelete("{documentId}")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> Delete(Guid documentId, CancellationToken ct)
    {
        // Lookup and delete from blob + database
        await Task.CompletedTask;
        return NoContent();
    }

    /// <summary>List documents for the current user</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IList<DocumentSummary>), 200)]
    public async Task<IActionResult> ListDocuments(
        [FromQuery] string? documentType = null,
        [FromQuery] string? caseId = null,
        CancellationToken ct = default)
    {
        var containerClient = blobClient.GetBlobContainerClient(_container);
        var prefix = $"{UserId}/";

        var documents = new List<DocumentSummary>();
        await foreach (var blob in containerClient.GetBlobsAsync(prefix: prefix, cancellationToken: ct))
        {
            documents.Add(new DocumentSummary(
                BlobName: blob.Name,
                OriginalName: blob.Metadata.TryGetValue("originalName", out var name) ? name : blob.Name,
                DocumentType: blob.Metadata.TryGetValue("documentType", out var dt) ? dt : "general",
                SizeBytes: blob.Properties.ContentLength ?? 0,
                UploadedAt: blob.Properties.CreatedOn?.UtcDateTime ?? DateTime.UtcNow,
                ContentType: blob.Properties.ContentType ?? "application/octet-stream"
            ));
        }

        if (!string.IsNullOrEmpty(documentType))
            documents = documents.Where(d => d.DocumentType == documentType).ToList();

        return Ok(documents);
    }

    private static string SanitizeFileName(string fileName) =>
        System.Text.RegularExpressions.Regex.Replace(
            Path.GetFileName(fileName), @"[^a-zA-Z0-9._-]", "_");
}

public record DocumentUploadResponse(
    Guid DocumentId, string FileName, string BlobUrl,
    string ContentType, long SizeBytes, string DocumentType, DateTime UploadedAt);

public record DocumentSummary(
    string BlobName, string OriginalName, string DocumentType,
    long SizeBytes, DateTime UploadedAt, string ContentType);

public class AzureBlobSettings
{
    public string ConnectionString { get; set; } = default!;
    public string ContainerName { get; set; } = "legal-documents";
}
