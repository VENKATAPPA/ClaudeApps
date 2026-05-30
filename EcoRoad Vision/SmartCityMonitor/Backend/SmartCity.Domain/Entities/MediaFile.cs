namespace SmartCity.Domain.Entities;

public class MediaFile : BaseEntity
{
    public string FileName { get; private set; } = string.Empty;
    public string BlobUrl { get; private set; } = string.Empty;
    public string? ThumbnailUrl { get; private set; }
    public string ContentType { get; private set; } = string.Empty;
    public long FileSizeBytes { get; private set; }
    public string? RelatedEntityId { get; private set; }
    public string? RelatedEntityType { get; private set; }
    public string? UploadedByUserId { get; private set; }
    public bool IsProcessed { get; private set; }
    public string? AiJobId { get; private set; }

    private MediaFile() { }

    public static MediaFile Create(string fileName, string blobUrl, string contentType,
        long size, string uploadedByUserId, string? relatedId = null, string? relatedType = null)
    {
        return new MediaFile
        {
            FileName = fileName,
            BlobUrl = blobUrl,
            ContentType = contentType,
            FileSizeBytes = size,
            UploadedByUserId = uploadedByUserId,
            RelatedEntityId = relatedId,
            RelatedEntityType = relatedType,
            IsProcessed = false,
            CreatedBy = uploadedByUserId
        };
    }

    public void MarkProcessed(string aiJobId)
    {
        IsProcessed = true;
        AiJobId = aiJobId;
    }

    public void SetThumbnail(string url) => ThumbnailUrl = url;
}
