namespace CineBuzz.Backend.Core.DTOs;

// Auth DTOs
public class LoginRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RegisterRequest
{
    public string Email { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string ConfirmPassword { get; set; } = string.Empty;
}

public class AuthResponse
{
    public UserDto User { get; set; } = new();
    public string Token { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
}

public class UserDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public string Role { get; set; } = string.Empty;
    public string SubscriptionPlan { get; set; } = string.Empty;
}

// Project DTOs
public class CreateProjectRequest
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}

public class UpdateProjectRequest
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
}

public class ProjectDto
{
    public string Id { get; set; } = string.Empty;
    public string MovieId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public List<VideoAssetDto> Assets { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

// Video DTOs
public class VideoAssetDto
{
    public string Id { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public double Duration { get; set; }
    public string StorageUrl { get; set; } = string.Empty;
    public string? ThumbnailUrl { get; set; }
    public string Status { get; set; } = string.Empty;
    public int ProcessingProgress { get; set; }
}

public class UploadVideoRequest
{
    public string ProjectId { get; set; } = string.Empty;
}

// AI Job DTOs
public class AIJobDto
{
    public string Id { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int Progress { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class CreateAIJobRequest
{
    public string Type { get; set; } = string.Empty;
    public Dictionary<string, object> InputParameters { get; set; } = new();
}

// Caption DTOs
public class GeneratedCaptionDto
{
    public string Id { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public float ViralScore { get; set; }
    public float EngagementPrediction { get; set; }
}

public class GenerateCaptionRequest
{
    public string Type { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string SceneContent { get; set; } = string.Empty;
}

// Hashtag DTOs
public class GeneratedHashtagDto
{
    public string Id { get; set; } = string.Empty;
    public List<string> Tags { get; set; } = new();
    public string Category { get; set; } = string.Empty;
    public bool Trending { get; set; }
    public int? SearchVolume { get; set; }
}

public class GenerateHashtagRequest
{
    public string MovieTitle { get; set; } = string.Empty;
    public List<string> Keywords { get; set; } = new();
    public string Region { get; set; } = string.Empty;
}

// Social Post DTOs
public class SocialPostDto
{
    public string Id { get; set; } = string.Empty;
    public string Platform { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public List<string> MediaUrls { get; set; } = new();
    public string Status { get; set; } = string.Empty;
    public DateTime? ScheduledTime { get; set; }
    public DateTime? PublishedTime { get; set; }
}

public class CreateSocialPostRequest
{
    public string Platform { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public List<string> MediaUrls { get; set; } = new();
    public DateTime? ScheduledTime { get; set; }
}

// Analytics DTOs
public class AnalyticsDto
{
    public string ProjectId { get; set; } = string.Empty;
    public long TotalViews { get; set; }
    public long TotalEngagement { get; set; }
    public float ViralScore { get; set; }
    public List<PlatformMetricDto> PlatformMetrics { get; set; } = new();
}

public class PlatformMetricDto
{
    public string Platform { get; set; } = string.Empty;
    public long Views { get; set; }
    public long Engagement { get; set; }
    public int Followers { get; set; }
    public float Growth { get; set; }
}

// API Response DTOs
public class ApiResponse<T>
{
    public bool Success { get; set; }
    public T? Data { get; set; }
    public string? Message { get; set; }
    public Dictionary<string, string[]>? Errors { get; set; }
}

public class PaginatedResponse<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int PageNumber { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (TotalCount + PageSize - 1) / PageSize;
    public bool HasNextPage => PageNumber < TotalPages;
    public bool HasPreviousPage => PageNumber > 1;
}
