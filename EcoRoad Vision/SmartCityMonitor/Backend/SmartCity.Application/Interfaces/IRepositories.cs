using SmartCity.Domain.Entities;
using SmartCity.Domain.Enums;
using SmartCity.Domain.ValueObjects;

namespace SmartCity.Application.Interfaces;

public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<IEnumerable<T>> GetAllAsync(CancellationToken ct = default);
    Task AddAsync(T entity, CancellationToken ct = default);
    Task UpdateAsync(T entity, CancellationToken ct = default);
    Task DeleteAsync(Guid id, CancellationToken ct = default);
}

public interface IRoadIssueRepository : IRepository<RoadIssue>
{
    Task<(IEnumerable<RoadIssue> Items, int Total)> GetPagedAsync(
        int page, int pageSize, IssueType? type, IssueSeverity? severity,
        IssueStatus? status, string? wardName, DateTime? from, DateTime? to,
        CancellationToken ct = default);

    Task<IEnumerable<RoadIssue>> GetNearbyAsync(GpsLocation center,
        double radiusMeters, int limit = 50, CancellationToken ct = default);

    Task<IEnumerable<RoadIssue>> GetByWardAsync(string wardName, CancellationToken ct = default);

    Task<Dictionary<IssueType, int>> GetCountByTypeAsync(
        DateTime from, DateTime to, CancellationToken ct = default);

    Task<IEnumerable<RoadIssue>> GetDuplicateCandidatesAsync(
        GpsLocation location, IssueType type, double radiusMeters = 50,
        CancellationToken ct = default);

    Task<int> GetActiveCountByZoneAsync(string zoneId, CancellationToken ct = default);
}

public interface IGarbageReportRepository : IRepository<GarbageReport>
{
    Task<(IEnumerable<GarbageReport> Items, int Total)> GetPagedAsync(
        int page, int pageSize, IssueStatus? status, string? wardName,
        CancellationToken ct = default);

    Task<IEnumerable<GarbageReport>> GetHotspotsAsync(
        int minRecurrence = 3, CancellationToken ct = default);

    Task<IEnumerable<GarbageReport>> GetNearbyAsync(
        GpsLocation center, double radiusMeters, CancellationToken ct = default);
}

public interface ITreeDetectionRepository : IRepository<TreeDetection>
{
    Task<int> GetCountByWardAsync(string wardName, CancellationToken ct = default);
    Task<int> GetHealthyCountByWardAsync(string wardName, CancellationToken ct = default);
    Task<IEnumerable<TreeDetection>> GetRequiringAttentionAsync(CancellationToken ct = default);
    Task<IEnumerable<TreeDetection>> GetByZoneAsync(string zoneId, CancellationToken ct = default);
}

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByEmailAsync(string email, CancellationToken ct = default);
    Task<User?> GetByRefreshTokenAsync(string token, CancellationToken ct = default);
    Task<IEnumerable<User>> GetByRoleAsync(UserRole role, CancellationToken ct = default);
    Task<IEnumerable<User>> GetTopContributorsAsync(int limit = 10, CancellationToken ct = default);
}

public interface INotificationRepository : IRepository<Notification>
{
    Task<IEnumerable<Notification>> GetUnreadByUserAsync(string userId, CancellationToken ct = default);
    Task MarkAllReadAsync(string userId, CancellationToken ct = default);
    Task<int> GetUnreadCountAsync(string userId, CancellationToken ct = default);
}

public interface IEnvironmentalScoreRepository : IRepository<EnvironmentalScore>
{
    Task<EnvironmentalScore?> GetLatestByWardAsync(string wardName, CancellationToken ct = default);
    Task<IEnumerable<EnvironmentalScore>> GetLeaderboardAsync(int limit = 20, CancellationToken ct = default);
    Task<IEnumerable<EnvironmentalScore>> GetTrendAsync(string wardName, int months = 6, CancellationToken ct = default);
}

public interface IAuditLogRepository
{
    Task AddAsync(AuditLog log, CancellationToken ct = default);
    Task<IEnumerable<AuditLog>> GetByEntityAsync(string entityType, string entityId, CancellationToken ct = default);
    Task<IEnumerable<AuditLog>> GetByUserAsync(string userId, DateTime from, DateTime to, CancellationToken ct = default);
}
