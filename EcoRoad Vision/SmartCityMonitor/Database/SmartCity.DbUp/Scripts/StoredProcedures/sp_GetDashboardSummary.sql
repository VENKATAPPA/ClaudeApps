-- Stored Procedure: Get Dashboard Summary
-- Version: 001

CREATE OR ALTER PROCEDURE sp_GetDashboardSummary
    @ZoneId     NVARCHAR(100) = NULL,
    @FromDate   DATETIME2     = NULL,
    @ToDate     DATETIME2     = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @From DATETIME2 = ISNULL(@FromDate, DATEADD(DAY, -30, SYSUTCDATETIME()));
    DECLARE @To   DATETIME2 = ISNULL(@ToDate, SYSUTCDATETIME());

    -- Total and active issues
    SELECT
        COUNT(*)                                                        AS TotalIssues,
        SUM(CASE WHEN Status NOT IN (6,7,8,9) THEN 1 ELSE 0 END)       AS ActiveIssues,
        SUM(CASE WHEN Status = 6 THEN 1 ELSE 0 END)                    AS ResolvedIssues,
        SUM(CASE WHEN CAST(CreatedAt AS DATE) = CAST(SYSUTCDATETIME() AS DATE) THEN 1 ELSE 0 END) AS TodayDetections,
        AVG(CASE WHEN ResolvedAt IS NOT NULL
                 THEN DATEDIFF(HOUR, CreatedAt, ResolvedAt)
                 ELSE NULL END) * 1.0                                   AS AvgResolutionHours
    FROM RoadIssues
    WHERE IsDeleted = 0
      AND (@ZoneId IS NULL OR MunicipalZoneId = @ZoneId)
      AND CreatedAt BETWEEN @From AND @To;

    -- Tree count
    SELECT COUNT(*) AS TotalTrees
    FROM TreeDetections
    WHERE IsDeleted = 0
      AND (@ZoneId IS NULL OR MunicipalZoneId = @ZoneId);

    -- Garbage hotspots
    SELECT COUNT(*) AS GarbageHotspots
    FROM GarbageReports
    WHERE IsDeleted = 0
      AND IsRecurringHotspot = 1
      AND (@ZoneId IS NULL OR MunicipalZoneId = @ZoneId);

    -- Issues by type
    SELECT Type, COUNT(*) AS Count
    FROM RoadIssues
    WHERE IsDeleted = 0
      AND CreatedAt BETWEEN @From AND @To
      AND (@ZoneId IS NULL OR MunicipalZoneId = @ZoneId)
    GROUP BY Type
    ORDER BY Count DESC;

    -- Issues by severity
    SELECT Severity, COUNT(*) AS Count
    FROM RoadIssues
    WHERE IsDeleted = 0
      AND CreatedAt BETWEEN @From AND @To
      AND (@ZoneId IS NULL OR MunicipalZoneId = @ZoneId)
    GROUP BY Severity
    ORDER BY Severity;

    -- Weekly trend (last 7 days)
    SELECT
        CAST(CreatedAt AS DATE)     AS Label,
        COUNT(*)                    AS Value
    FROM RoadIssues
    WHERE IsDeleted = 0
      AND CreatedAt >= DATEADD(DAY, -7, SYSUTCDATETIME())
      AND (@ZoneId IS NULL OR MunicipalZoneId = @ZoneId)
    GROUP BY CAST(CreatedAt AS DATE)
    ORDER BY Label;
END;
GO

PRINT 'Stored procedure sp_GetDashboardSummary created.';
