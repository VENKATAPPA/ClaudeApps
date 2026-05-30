-- View: Issue Heatmap Data
-- Returns GPS points with weight for heatmap rendering

CREATE OR ALTER VIEW vw_IssueHeatmap AS
SELECT
    g.Latitude,
    g.Longitude,
    ri.Type,
    ri.Severity,
    ri.Status,
    ri.WardName,
    ri.MunicipalZoneId,
    -- Weighted score: Critical=4, High=3, Medium=2, Low=1
    CAST(ri.Severity AS FLOAT) AS Weight,
    ri.CreatedAt
FROM RoadIssues ri
INNER JOIN GPSLocations g ON g.EntityId = ri.Id AND g.EntityType = 'RoadIssue'
WHERE ri.IsDeleted = 0;
GO

CREATE OR ALTER VIEW vw_GarbageHeatmap AS
SELECT
    g.Latitude,
    g.Longitude,
    gr.GarbageType,
    gr.Severity,
    gr.IsRecurringHotspot,
    gr.WardName,
    gr.MunicipalZoneId,
    CAST(gr.Severity AS FLOAT) + (CASE WHEN gr.IsRecurringHotspot = 1 THEN 1.5 ELSE 0 END) AS Weight,
    gr.CreatedAt
FROM GarbageReports gr
INNER JOIN GPSLocations g ON g.EntityId = gr.Id AND g.EntityType = 'GarbageReport'
WHERE gr.IsDeleted = 0;
GO

CREATE OR ALTER VIEW vw_TreeMap AS
SELECT
    g.Latitude,
    g.Longitude,
    td.Species,
    td.Status,
    td.HealthScore,
    td.RequiresAttention,
    td.WardName,
    td.MunicipalZoneId,
    td.CreatedAt
FROM TreeDetections td
INNER JOIN GPSLocations g ON g.EntityId = td.Id AND g.EntityType = 'TreeDetection'
WHERE td.IsDeleted = 0;
GO

CREATE OR ALTER VIEW vw_WardSummary AS
SELECT
    ri.WardName,
    COUNT(ri.Id)                                                    AS TotalIssues,
    SUM(CASE WHEN ri.Status NOT IN (6,7,8,9) THEN 1 ELSE 0 END)    AS ActiveIssues,
    SUM(CASE WHEN ri.Status = 6 THEN 1 ELSE 0 END)                 AS ResolvedIssues,
    SUM(CASE WHEN ri.Severity = 4 THEN 1 ELSE 0 END)               AS CriticalIssues,
    AVG(CASE WHEN ri.ResolvedAt IS NOT NULL
             THEN DATEDIFF(HOUR, ri.CreatedAt, ri.ResolvedAt)
             ELSE NULL END) * 1.0                                   AS AvgResolutionHours
FROM RoadIssues ri
WHERE ri.IsDeleted = 0
GROUP BY ri.WardName;
GO

PRINT 'Views created: vw_IssueHeatmap, vw_GarbageHeatmap, vw_TreeMap, vw_WardSummary';
