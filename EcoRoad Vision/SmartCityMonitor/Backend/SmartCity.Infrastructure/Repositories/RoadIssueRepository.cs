using Dapper;
using Microsoft.Data.SqlClient;
using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Domain.Entities;
using SmartCity.Domain.Enums;
using SmartCity.Domain.ValueObjects;
using System.Data;

namespace SmartCity.Infrastructure.Repositories;

public class RoadIssueRepository : IRoadIssueRepository
{
    private readonly string _connectionString;

    public RoadIssueRepository(string connectionString)
        => _connectionString = connectionString;

    private IDbConnection Connection => new SqlConnection(_connectionString);

    public async Task<RoadIssue?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        const string sql = """
            SELECT ri.*, gl.Latitude, gl.Longitude, gl.Altitude, gl.AccuracyMeters
            FROM RoadIssues ri
            INNER JOIN GPSLocations gl ON gl.EntityId = ri.Id AND gl.EntityType = 'RoadIssue'
            WHERE ri.Id = @Id AND ri.IsDeleted = 0
            """;
        using var conn = Connection;
        var result = await conn.QueryFirstOrDefaultAsync<dynamic>(
            new CommandDefinition(sql, new { Id = id }, cancellationToken: ct));
        return result == null ? null : MapFromDynamic(result);
    }

    public async Task<IEnumerable<RoadIssue>> GetAllAsync(CancellationToken ct = default)
    {
        const string sql = """
            SELECT ri.*, gl.Latitude, gl.Longitude
            FROM RoadIssues ri
            INNER JOIN GPSLocations gl ON gl.EntityId = ri.Id AND gl.EntityType = 'RoadIssue'
            WHERE ri.IsDeleted = 0
            ORDER BY ri.CreatedAt DESC
            """;
        using var conn = Connection;
        var results = await conn.QueryAsync<dynamic>(
            new CommandDefinition(sql, cancellationToken: ct));
        return results.Select(MapFromDynamic);
    }

    public async Task<(IEnumerable<RoadIssue> Items, int Total)> GetPagedAsync(
        int page, int pageSize, IssueType? type, IssueSeverity? severity,
        IssueStatus? status, string? wardName, DateTime? from, DateTime? to,
        CancellationToken ct = default)
    {
        var offset = (page - 1) * pageSize;
        var conditions = new List<string> { "ri.IsDeleted = 0" };
        var parameters = new DynamicParameters();
        parameters.Add("@Offset", offset);
        parameters.Add("@PageSize", pageSize);

        if (type.HasValue) { conditions.Add("ri.Type = @Type"); parameters.Add("@Type", (int)type.Value); }
        if (severity.HasValue) { conditions.Add("ri.Severity = @Severity"); parameters.Add("@Severity", (int)severity.Value); }
        if (status.HasValue) { conditions.Add("ri.Status = @Status"); parameters.Add("@Status", (int)status.Value); }
        if (!string.IsNullOrEmpty(wardName)) { conditions.Add("ri.WardName = @WardName"); parameters.Add("@WardName", wardName); }
        if (from.HasValue) { conditions.Add("ri.CreatedAt >= @From"); parameters.Add("@From", from.Value); }
        if (to.HasValue) { conditions.Add("ri.CreatedAt <= @To"); parameters.Add("@To", to.Value); }

        var where = string.Join(" AND ", conditions);
        var sql = $"""
            SELECT COUNT(*) FROM RoadIssues ri WHERE {where};
            SELECT ri.*, gl.Latitude, gl.Longitude
            FROM RoadIssues ri
            INNER JOIN GPSLocations gl ON gl.EntityId = ri.Id AND gl.EntityType = 'RoadIssue'
            WHERE {where}
            ORDER BY ri.CreatedAt DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
            """;

        using var conn = Connection;
        using var multi = await conn.QueryMultipleAsync(
            new CommandDefinition(sql, parameters, cancellationToken: ct));
        var total = await multi.ReadFirstAsync<int>();
        var items = (await multi.ReadAsync<dynamic>()).Select(MapFromDynamic);
        return (items, total);
    }

    public async Task<IEnumerable<RoadIssue>> GetNearbyAsync(GpsLocation center,
        double radiusMeters, int limit = 50, CancellationToken ct = default)
    {
        const string sql = """
            SELECT TOP (@Limit) ri.*, gl.Latitude, gl.Longitude,
                geography::Point(gl.Latitude, gl.Longitude, 4326)
                    .STDistance(geography::Point(@Lat, @Lon, 4326)) AS DistanceMeters
            FROM RoadIssues ri
            INNER JOIN GPSLocations gl ON gl.EntityId = ri.Id AND gl.EntityType = 'RoadIssue'
            WHERE ri.IsDeleted = 0
              AND ri.Status NOT IN (6,7,8,9)
              AND geography::Point(gl.Latitude, gl.Longitude, 4326)
                    .STDistance(geography::Point(@Lat, @Lon, 4326)) <= @Radius
            ORDER BY DistanceMeters ASC
            """;
        using var conn = Connection;
        var results = await conn.QueryAsync<dynamic>(new CommandDefinition(sql,
            new { Lat = center.Latitude, Lon = center.Longitude, Radius = radiusMeters, Limit = limit },
            cancellationToken: ct));
        return results.Select(MapFromDynamic);
    }

    public async Task<IEnumerable<RoadIssue>> GetByWardAsync(string wardName, CancellationToken ct = default)
    {
        const string sql = """
            SELECT ri.*, gl.Latitude, gl.Longitude
            FROM RoadIssues ri
            INNER JOIN GPSLocations gl ON gl.EntityId = ri.Id AND gl.EntityType = 'RoadIssue'
            WHERE ri.WardName = @WardName AND ri.IsDeleted = 0
            ORDER BY ri.CreatedAt DESC
            """;
        using var conn = Connection;
        var results = await conn.QueryAsync<dynamic>(
            new CommandDefinition(sql, new { WardName = wardName }, cancellationToken: ct));
        return results.Select(MapFromDynamic);
    }

    public async Task<Dictionary<IssueType, int>> GetCountByTypeAsync(
        DateTime from, DateTime to, CancellationToken ct = default)
    {
        const string sql = """
            SELECT Type, COUNT(*) AS Count
            FROM RoadIssues
            WHERE IsDeleted = 0 AND CreatedAt BETWEEN @From AND @To
            GROUP BY Type
            """;
        using var conn = Connection;
        var results = await conn.QueryAsync<dynamic>(
            new CommandDefinition(sql, new { From = from, To = to }, cancellationToken: ct));
        return results.ToDictionary(
            r => (IssueType)(int)r.Type,
            r => (int)r.Count);
    }

    public async Task<IEnumerable<RoadIssue>> GetDuplicateCandidatesAsync(
        GpsLocation location, IssueType type, double radiusMeters = 50,
        CancellationToken ct = default)
    {
        const string sql = """
            SELECT ri.*, gl.Latitude, gl.Longitude
            FROM RoadIssues ri
            INNER JOIN GPSLocations gl ON gl.EntityId = ri.Id AND gl.EntityType = 'RoadIssue'
            WHERE ri.IsDeleted = 0
              AND ri.Type = @Type
              AND ri.Status NOT IN (6,7,8,9)
              AND geography::Point(gl.Latitude, gl.Longitude, 4326)
                    .STDistance(geography::Point(@Lat, @Lon, 4326)) <= @Radius
            ORDER BY ri.CreatedAt DESC
            """;
        using var conn = Connection;
        var results = await conn.QueryAsync<dynamic>(new CommandDefinition(sql,
            new { Lat = location.Latitude, Lon = location.Longitude, Type = (int)type, Radius = radiusMeters },
            cancellationToken: ct));
        return results.Select(MapFromDynamic);
    }

    public async Task<int> GetActiveCountByZoneAsync(string zoneId, CancellationToken ct = default)
    {
        const string sql = "SELECT COUNT(*) FROM RoadIssues WHERE MunicipalZoneId = @ZoneId AND Status NOT IN (6,7) AND IsDeleted = 0";
        using var conn = Connection;
        return await conn.ExecuteScalarAsync<int>(
            new CommandDefinition(sql, new { ZoneId = zoneId }, cancellationToken: ct));
    }

    public async Task AddAsync(RoadIssue entity, CancellationToken ct = default)
    {
        const string sql = """
            INSERT INTO RoadIssues (Id, Title, Description, Type, Severity, Status,
                Address, WardName, MunicipalZoneId, ReportedByUserId, AiConfidenceScore,
                AiModelVersion, IsAiDetected, IsDuplicate, DuplicateOfIssueId,
                UpvoteCount, ImageUrl, ThumbnailUrl, VideoUrl, CreatedAt, CreatedBy, IsDeleted)
            VALUES (@Id, @Title, @Description, @Type, @Severity, @Status,
                @Address, @WardName, @MunicipalZoneId, @ReportedByUserId, @AiConfidenceScore,
                @AiModelVersion, @IsAiDetected, @IsDuplicate, @DuplicateOfIssueId,
                @UpvoteCount, @ImageUrl, @ThumbnailUrl, @VideoUrl, @CreatedAt, @CreatedBy, 0);

            INSERT INTO GPSLocations (Id, EntityId, EntityType, Latitude, Longitude, CreatedAt)
            VALUES (NEWID(), @Id, 'RoadIssue', @Latitude, @Longitude, @CreatedAt);
            """;
        using var conn = Connection;
        await conn.ExecuteAsync(new CommandDefinition(sql, new
        {
            entity.Id, entity.Title, entity.Description,
            Type = (int)entity.Type, Severity = (int)entity.Severity, Status = (int)entity.Status,
            entity.Address, entity.WardName, entity.MunicipalZoneId, entity.ReportedByUserId,
            entity.AiConfidenceScore, entity.AiModelVersion, entity.IsAiDetected,
            entity.IsDuplicate, entity.DuplicateOfIssueId, entity.UpvoteCount,
            entity.ImageUrl, entity.ThumbnailUrl, entity.VideoUrl,
            entity.CreatedAt, entity.CreatedBy,
            Latitude = entity.Location.Latitude, Longitude = entity.Location.Longitude
        }, cancellationToken: ct));
    }

    public async Task UpdateAsync(RoadIssue entity, CancellationToken ct = default)
    {
        const string sql = """
            UPDATE RoadIssues SET
                Title = @Title, Description = @Description, Status = @Status,
                Severity = @Severity, AssignedToUserId = @AssignedToUserId,
                AssignedDepartment = @AssignedDepartment, DueDate = @DueDate,
                ResolvedAt = @ResolvedAt, ResolutionNotes = @ResolutionNotes,
                IsDuplicate = @IsDuplicate, DuplicateOfIssueId = @DuplicateOfIssueId,
                UpvoteCount = @UpvoteCount, UpdatedAt = @UpdatedAt, UpdatedBy = @UpdatedBy
            WHERE Id = @Id
            """;
        using var conn = Connection;
        await conn.ExecuteAsync(new CommandDefinition(sql, new
        {
            entity.Id, entity.Title, entity.Description, Status = (int)entity.Status,
            Severity = (int)entity.Severity, entity.AssignedToUserId, entity.AssignedDepartment,
            entity.DueDate, entity.ResolvedAt, entity.ResolutionNotes,
            entity.IsDuplicate, entity.DuplicateOfIssueId, entity.UpvoteCount,
            entity.UpdatedAt, entity.UpdatedBy
        }, cancellationToken: ct));
    }

    public async Task DeleteAsync(Guid id, CancellationToken ct = default)
    {
        const string sql = "UPDATE RoadIssues SET IsDeleted = 1 WHERE Id = @Id";
        using var conn = Connection;
        await conn.ExecuteAsync(new CommandDefinition(sql, new { Id = id }, cancellationToken: ct));
    }

    private static RoadIssue MapFromDynamic(dynamic d)
    {
        // Use reflection-based mapping via factory
        return RoadIssue.CreateFromAI(
            (IssueType)(int)d.Type,
            (IssueSeverity)(int)d.Severity,
            new GpsLocation((double)d.Latitude, (double)d.Longitude),
            (double)(d.AiConfidenceScore ?? 0.0),
            (string?)d.AiModelVersion ?? "",
            (string?)d.ImageUrl,
            (string?)d.ReportedByUserId ?? "");
    }
}
