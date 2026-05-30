using SmartCity.Domain.Enums;
using SmartCity.Domain.ValueObjects;

namespace SmartCity.Domain.Entities;

public class TreeDetection : BaseEntity
{
    public GpsLocation Location { get; private set; } = null!;
    public string? Species { get; private set; }
    public TreeStatus Status { get; private set; }
    public TreeHealthScore HealthScore { get; private set; }
    public double CanopyDiameterMeters { get; private set; }
    public double EstimatedHeightMeters { get; private set; }
    public double AiConfidenceScore { get; private set; }
    public string? ImageUrl { get; private set; }
    public string? WardName { get; private set; }
    public string? MunicipalZoneId { get; private set; }
    public string? DetectedByUserId { get; private set; }
    public bool RequiresAttention { get; private set; }
    public string? AttentionReason { get; private set; }

    private TreeDetection() { }

    public static TreeDetection Create(GpsLocation location, string? species,
        TreeStatus status, double confidence, string? imageUrl,
        string detectedByUserId, double height = 0, double canopy = 0)
    {
        return new TreeDetection
        {
            Location = location,
            Species = species,
            Status = status,
            HealthScore = status == TreeStatus.Fallen ? TreeHealthScore.Critical :
                          status == TreeStatus.Diseased ? TreeHealthScore.Poor :
                          TreeHealthScore.Good,
            AiConfidenceScore = confidence,
            ImageUrl = imageUrl,
            DetectedByUserId = detectedByUserId,
            EstimatedHeightMeters = height,
            CanopyDiameterMeters = canopy,
            RequiresAttention = status is TreeStatus.Fallen or TreeStatus.Diseased or TreeStatus.Hazardous,
            CreatedBy = detectedByUserId
        };
    }

    public void FlagForAttention(string reason, string by)
    {
        RequiresAttention = true;
        AttentionReason = reason;
        MarkUpdated(by);
    }
}
