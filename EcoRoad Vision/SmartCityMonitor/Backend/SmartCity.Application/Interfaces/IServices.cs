using SmartCity.Application.DTOs;
using SmartCity.Domain.Enums;

namespace SmartCity.Application.Interfaces;

public interface IAIDetectionService
{
    Task<AIDetectionResult> DetectAsync(Stream imageStream, string fileName,
        double latitude, double longitude, CancellationToken ct = default);
    Task<bool> IsDuplicateAsync(double lat, double lon, IssueType type,
        double radiusMeters = 50, CancellationToken ct = default);
}

public interface IMediaService
{
    Task<string> UploadImageAsync(Stream stream, string fileName, string container,
        CancellationToken ct = default);
    Task<string> GenerateThumbnailAsync(string blobUrl, CancellationToken ct = default);
    Task DeleteAsync(string blobUrl, CancellationToken ct = default);
    Task<string> GetSasUrlAsync(string blobUrl, TimeSpan expiry, CancellationToken ct = default);
}

public interface INotificationService
{
    Task SendPushAsync(string userId, string title, string message,
        Dictionary<string, string>? data = null, CancellationToken ct = default);
    Task SendEmailAsync(string to, string subject, string body, CancellationToken ct = default);
    Task SendSmsAsync(string phone, string message, CancellationToken ct = default);
    Task BroadcastAsync(string title, string message, string? wardName = null,
        CancellationToken ct = default);
}

public interface IGeocodingService
{
    Task<AddressInfo> ReverseGeocodeAsync(double lat, double lon, CancellationToken ct = default);
    Task<(double Lat, double Lon)> GeocodeAsync(string address, CancellationToken ct = default);
}

public interface IAnalyticsService
{
    Task<DashboardSummaryDto> GetDashboardSummaryAsync(string? zoneId = null, CancellationToken ct = default);
    Task<IEnumerable<HeatmapPointDto>> GetHeatmapDataAsync(
        DateTime from, DateTime to, string? issueType = null, CancellationToken ct = default);
    Task<IEnumerable<TrendDataDto>> GetTrendDataAsync(
        string metric, int days = 30, string? wardName = null, CancellationToken ct = default);
    Task RecalculateEnvironmentalScoresAsync(CancellationToken ct = default);
}

public interface IReportExportService
{
    Task<byte[]> ExportIssuesToExcelAsync(IssueFilterDto filter, CancellationToken ct = default);
    Task<byte[]> ExportIssuesToPdfAsync(IssueFilterDto filter, CancellationToken ct = default);
    Task<byte[]> ExportAnalyticsReportAsync(string wardName, DateTime from, DateTime to,
        CancellationToken ct = default);
}

public interface IJwtService
{
    string GenerateAccessToken(string userId, string email, string role);
    string GenerateRefreshToken();
    (string UserId, string Email, string Role) ValidateToken(string token);
}

public interface ICurrentUserService
{
    string? UserId { get; }
    string? Email { get; }
    string? Role { get; }
    string? IpAddress { get; }
    bool IsAuthenticated { get; }
}

public interface IRealtimeHub
{
    Task BroadcastIssueCreatedAsync(object issue);
    Task BroadcastIssueUpdatedAsync(object issue);
    Task SendToUserAsync(string userId, string eventName, object data);
    Task BroadcastToWardAsync(string wardName, string eventName, object data);
}
