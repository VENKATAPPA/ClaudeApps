using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Sas;
using SmartCity.Application.Interfaces;
using Microsoft.Extensions.Logging;

namespace SmartCity.Infrastructure.Azure;

public class BlobStorageService : IMediaService
{
    private readonly BlobServiceClient _blobServiceClient;
    private readonly ILogger<BlobStorageService> _logger;

    public BlobStorageService(string connectionString, ILogger<BlobStorageService> logger)
    {
        _blobServiceClient = new BlobServiceClient(connectionString);
        _logger = logger;
    }

    public async Task<string> UploadImageAsync(Stream stream, string fileName,
        string container, CancellationToken ct = default)
    {
        var containerClient = _blobServiceClient.GetBlobContainerClient(container);
        await containerClient.CreateIfNotExistsAsync(PublicAccessType.None, cancellationToken: ct);

        var blobName = $"{DateTime.UtcNow:yyyy/MM/dd}/{Guid.NewGuid()}_{SanitizeFileName(fileName)}";
        var blobClient = containerClient.GetBlobClient(blobName);

        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        var contentType = extension switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            ".mp4" => "video/mp4",
            ".webm" => "video/webm",
            _ => "application/octet-stream"
        };

        await blobClient.UploadAsync(stream, new BlobHttpHeaders { ContentType = contentType }, cancellationToken: ct);
        _logger.LogInformation("Uploaded blob: {BlobName} to {Container}", blobName, container);
        return blobClient.Uri.ToString();
    }

    public async Task<string> GenerateThumbnailAsync(string blobUrl, CancellationToken ct = default)
    {
        // In production: use Azure Computer Vision or a Function to resize
        // For now return the original URL with a thumbnail suffix indicator
        return blobUrl.Replace("/smartcity-images/", "/smartcity-thumbnails/");
    }

    public async Task DeleteAsync(string blobUrl, CancellationToken ct = default)
    {
        var uri = new Uri(blobUrl);
        var pathParts = uri.AbsolutePath.TrimStart('/').Split('/', 2);
        if (pathParts.Length < 2) return;

        var containerClient = _blobServiceClient.GetBlobContainerClient(pathParts[0]);
        var blobClient = containerClient.GetBlobClient(pathParts[1]);
        await blobClient.DeleteIfExistsAsync(cancellationToken: ct);
    }

    public async Task<string> GetSasUrlAsync(string blobUrl, TimeSpan expiry, CancellationToken ct = default)
    {
        var uri = new Uri(blobUrl);
        var pathParts = uri.AbsolutePath.TrimStart('/').Split('/', 2);
        if (pathParts.Length < 2) return blobUrl;

        var containerClient = _blobServiceClient.GetBlobContainerClient(pathParts[0]);
        var blobClient = containerClient.GetBlobClient(pathParts[1]);

        var sasBuilder = new BlobSasBuilder
        {
            BlobContainerName = pathParts[0],
            BlobName = pathParts[1],
            Resource = "b",
            ExpiresOn = DateTimeOffset.UtcNow.Add(expiry)
        };
        sasBuilder.SetPermissions(BlobSasPermissions.Read);

        return blobClient.GenerateSasUri(sasBuilder).ToString();
    }

    private static string SanitizeFileName(string fileName)
    {
        var invalid = Path.GetInvalidFileNameChars();
        return string.Concat(fileName.Split(invalid));
    }
}
