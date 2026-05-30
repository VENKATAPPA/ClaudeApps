namespace CineBuzz.Backend.Core.Entities;

public abstract class BaseEntity
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string CreatedBy { get; set; } = string.Empty;
    public string UpdatedBy { get; set; } = string.Empty;
    public bool IsDeleted { get; set; } = false;
}

public class User : BaseEntity
{
    public string Email { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public UserRole Role { get; set; } = UserRole.VIEWER;
    public SubscriptionPlan SubscriptionPlan { get; set; } = SubscriptionPlan.FREE;
    public bool EmailVerified { get; set; } = false;
    public DateTime? LastLoginAt { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation properties
    public ICollection<Movie> Movies { get; set; } = new List<Movie>();
    public ICollection<Project> Projects { get; set; } = new List<Project>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}

public enum UserRole
{
    ADMIN,
    PRODUCER,
    MARKETER,
    INFLUENCER,
    VIEWER
}

public enum SubscriptionPlan
{
    FREE,
    STARTER,
    PROFESSIONAL,
    ENTERPRISE
}

public class Movie : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime ReleaseDate { get; set; }
    public string Genre { get; set; } = string.Empty; // Comma-separated
    public string? PosterUrl { get; set; }
    public string? BannerUrl { get; set; }
    public string UserId { get; set; } = string.Empty;

    // Navigation properties
    public User? User { get; set; }
    public ICollection<Project> Projects { get; set; } = new List<Project>();
}

public class Project : BaseEntity
{
    public string MovieId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public ProjectStatus Status { get; set; } = ProjectStatus.DRAFT;
    public string UserId { get; set; } = string.Empty;

    // Navigation properties
    public Movie? Movie { get; set; }
    public User? User { get; set; }
    public ICollection<VideoAsset> Assets { get; set; } = new List<VideoAsset>();
    public ICollection<AIJob> AIJobs { get; set; } = new List<AIJob>();
    public ICollection<SocialPost> SocialPosts { get; set; } = new List<SocialPost>();
    public ICollection<GeneratedCaption> Captions { get; set; } = new List<GeneratedCaption>();
    public ICollection<GeneratedHashtag> Hashtags { get; set; } = new List<GeneratedHashtag>();
}

public enum ProjectStatus
{
    DRAFT,
    IN_PROGRESS,
    PROCESSING,
    COMPLETED,
    PUBLISHED,
    ARCHIVED
}

public class VideoAsset : BaseEntity
{
    public string ProjectId { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public double Duration { get; set; }
    public string MimeType { get; set; } = string.Empty;
    public string StorageUrl { get; set; } = string.Empty;
    public string? ThumbnailUrl { get; set; }
    public AssetStatus Status { get; set; } = AssetStatus.UPLOADING;
    public int ProcessingProgress { get; set; } = 0;
    public string? Metadata { get; set; } // JSON serialized

    // Navigation properties
    public Project? Project { get; set; }
    public ICollection<SceneDetection> Scenes { get; set; } = new List<SceneDetection>();
}

public enum AssetStatus
{
    UPLOADING,
    PROCESSING,
    READY,
    FAILED
}

public class SceneDetection : BaseEntity
{
    public string AssetId { get; set; } = string.Empty;
    public SceneType Type { get; set; }
    public double StartTime { get; set; }
    public double EndTime { get; set; }
    public float Confidence { get; set; }
    public string Description { get; set; } = string.Empty;
    public float? EmotionalScore { get; set; }
    public float? ViralScore { get; set; }

    // Navigation properties
    public VideoAsset? Asset { get; set; }
}

public enum SceneType
{
    ACTION,
    DIALOGUE,
    EMOTIONAL,
    COMEDY,
    HERO_ENTRY,
    CLIMAX,
    VIRAL_MOMENT
}

public class AIJob : BaseEntity
{
    public string ProjectId { get; set; } = string.Empty;
    public AIJobType Type { get; set; }
    public JobStatus Status { get; set; } = JobStatus.QUEUED;
    public int Progress { get; set; } = 0;
    public string InputParameters { get; set; } = string.Empty; // JSON
    public string? OutputData { get; set; } // JSON
    public string? ErrorMessage { get; set; }
    public int? EstimatedTime { get; set; }
    public int? ActualTime { get; set; }
    public DateTime? CompletedAt { get; set; }

    // Navigation properties
    public Project? Project { get; set; }
}

public enum AIJobType
{
    VIDEO_GENERATION,
    SCENE_DETECTION,
    CAPTION_GENERATION,
    HASHTAG_GENERATION,
    POSTER_GENERATION,
    VOICE_SYNTHESIS,
    SUBTITLE_GENERATION,
    MEME_GENERATION
}

public enum JobStatus
{
    QUEUED,
    PROCESSING,
    COMPLETED,
    FAILED,
    CANCELLED
}

public class SocialPost : BaseEntity
{
    public string ProjectId { get; set; } = string.Empty;
    public SocialPlatform Platform { get; set; }
    public string Content { get; set; } = string.Empty;
    public string MediaUrls { get; set; } = string.Empty; // JSON array
    public PostStatus Status { get; set; } = PostStatus.DRAFT;
    public DateTime? ScheduledTime { get; set; }
    public DateTime? PublishedTime { get; set; }
    public string? EngagementData { get; set; } // JSON

    // Navigation properties
    public Project? Project { get; set; }
}

public enum SocialPlatform
{
    INSTAGRAM,
    FACEBOOK,
    YOUTUBE,
    TWITTER,
    SHARECHAT,
    MOJ,
    JOSH
}

public enum PostStatus
{
    DRAFT,
    SCHEDULED,
    PUBLISHED,
    FAILED,
    ARCHIVED
}

public class GeneratedCaption : BaseEntity
{
    public string ProjectId { get; set; } = string.Empty;
    public CaptionType Type { get; set; }
    public Language Language { get; set; }
    public string Content { get; set; } = string.Empty;
    public float ViralScore { get; set; }
    public float EngagementPrediction { get; set; }

    // Navigation properties
    public Project? Project { get; set; }
}

public enum CaptionType
{
    VIRAL,
    HERO,
    EMOTIONAL,
    MEME,
    HYPE,
    COUNTDOWN
}

public enum Language
{
    ENGLISH,
    HINDI,
    KANNADA,
    TAMIL,
    TELUGU,
    MALAYALAM
}

public class GeneratedHashtag : BaseEntity
{
    public string ProjectId { get; set; } = string.Empty;
    public string Tags { get; set; } = string.Empty; // JSON array
    public HashtagCategory Category { get; set; }
    public bool Trending { get; set; }
    public int? SearchVolume { get; set; }

    // Navigation properties
    public Project? Project { get; set; }
}

public enum HashtagCategory
{
    TRENDING,
    MOVIE,
    REGION,
    FAN,
    ENGAGEMENT
}

public class GeneratedPoster : BaseEntity
{
    public string ProjectId { get; set; } = string.Empty;
    public PosterType Type { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? ThumbnailUrl { get; set; }
    public string Resolution { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public float AIScore { get; set; }

    // Navigation properties
    public Project? Project { get; set; }
}

public enum PosterType
{
    CINEMATIC,
    THREE_D,
    MOTION,
    FESTIVAL,
    RELEASE,
    THUMBNAIL,
    OTT_BANNER
}

public class Notification : BaseEntity
{
    public string UserId { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? Data { get; set; } // JSON
    public bool Read { get; set; } = false;

    // Navigation properties
    public User? User { get; set; }
}

public enum NotificationType
{
    JOB_COMPLETED,
    JOB_FAILED,
    POST_PUBLISHED,
    NEW_TREND,
    ENGAGEMENT_MILESTONE,
    SYSTEM_ALERT
}

public class AuditLog : BaseEntity
{
    public string UserId { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string Entity { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string? OldValues { get; set; }
    public string? NewValues { get; set; }
    public string IpAddress { get; set; } = string.Empty;

    // Navigation properties
    public User? User { get; set; }
}
