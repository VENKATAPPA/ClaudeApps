-- Performance indexes for SmartCity Road Monitoring
-- Applied after all table creation scripts

-- ── RoadIssues ────────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_RoadIssues_Status_CreatedAt
    ON RoadIssues (Status, CreatedAt DESC)
    INCLUDE (IssueType, Severity, WardId);

CREATE NONCLUSTERED INDEX IX_RoadIssues_WardId_Status
    ON RoadIssues (WardId, Status)
    INCLUDE (IssueType, Severity, CreatedAt);

CREATE NONCLUSTERED INDEX IX_RoadIssues_ReportedBy_CreatedAt
    ON RoadIssues (ReportedByUserId, CreatedAt DESC)
    INCLUDE (IssueType, Status);

CREATE NONCLUSTERED INDEX IX_RoadIssues_IssueType_Severity
    ON RoadIssues (IssueType, Severity, Status)
    INCLUDE (CreatedAt, WardId);

CREATE NONCLUSTERED INDEX IX_RoadIssues_CreatedAt_IsDeleted
    ON RoadIssues (CreatedAt DESC, IsDeleted)
    WHERE IsDeleted = 0;

CREATE NONCLUSTERED INDEX IX_RoadIssues_AIDetected_Confidence
    ON RoadIssues (IsAIDetected, AIConfidence DESC)
    WHERE IsAIDetected = 1;

-- ── GarbageReports ────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_GarbageReports_Status_CreatedAt
    ON GarbageReports (Status, CreatedAt DESC)
    INCLUDE (GarbageType, Severity, WardId);

CREATE NONCLUSTERED INDEX IX_GarbageReports_WardId_RecurrenceCount
    ON GarbageReports (WardId, RecurrenceCount DESC)
    INCLUDE (GarbageType, Status, CreatedAt);

CREATE NONCLUSTERED INDEX IX_GarbageReports_IsHotspot
    ON GarbageReports (IsHotspot, CreatedAt DESC)
    WHERE IsHotspot = 1;

-- ── TreeDetections ────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_TreeDetections_Status_HealthScore
    ON TreeDetections (TreeStatus, HealthScore)
    INCLUDE (Species, WardId, CreatedAt);

CREATE NONCLUSTERED INDEX IX_TreeDetections_WardId_CreatedAt
    ON TreeDetections (WardId, CreatedAt DESC)
    INCLUDE (TreeStatus, HealthScore);

CREATE NONCLUSTERED INDEX IX_TreeDetections_FlaggedForAttention
    ON TreeDetections (FlaggedForAttention, CreatedAt DESC)
    WHERE FlaggedForAttention = 1;

-- ── GPSLocations ──────────────────────────────────────────────────────────────
-- Spatial index already created in 002_GPSLocations.sql
-- Additional covering index for common lookups
CREATE NONCLUSTERED INDEX IX_GPSLocations_WardId
    ON GPSLocations (WardId)
    INCLUDE (Latitude, Longitude);

-- ── Users ─────────────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_Users_Role_Status
    ON Users (Role, Status)
    INCLUDE (FullName, Email, ContributionScore);

CREATE NONCLUSTERED INDEX IX_Users_ContributionScore
    ON Users (ContributionScore DESC)
    INCLUDE (FullName, Role)
    WHERE Status = 1; -- Active users only

CREATE NONCLUSTERED INDEX IX_Users_RefreshTokenExpiry
    ON Users (RefreshTokenExpiry)
    INCLUDE (Id, RefreshToken)
    WHERE RefreshToken IS NOT NULL;

-- ── MediaFiles ────────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_MediaFiles_EntityId_EntityType
    ON MediaFiles (RelatedEntityId, RelatedEntityType)
    INCLUDE (BlobUrl, ThumbnailUrl, ProcessingStatus);

CREATE NONCLUSTERED INDEX IX_MediaFiles_ProcessingStatus
    ON MediaFiles (ProcessingStatus, CreatedAt)
    WHERE ProcessingStatus <> 2; -- Not yet processed

-- ── Notifications ─────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_Notifications_UserId_IsRead
    ON Notifications (UserId, IsRead, CreatedAt DESC)
    INCLUDE (Title, NotificationType);

CREATE NONCLUSTERED INDEX IX_Notifications_CreatedAt_SentPush
    ON Notifications (CreatedAt DESC, PushSent)
    WHERE PushSent = 0;

-- ── AuditLogs ─────────────────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_AuditLogs_UserId_Action
    ON AuditLogs (UserId, Action, CreatedAt DESC)
    INCLUDE (Success, IpAddress);

CREATE NONCLUSTERED INDEX IX_AuditLogs_CreatedAt
    ON AuditLogs (CreatedAt DESC)
    INCLUDE (UserId, Action, Success);

-- ── EnvironmentalScores ───────────────────────────────────────────────────────
CREATE NONCLUSTERED INDEX IX_EnvironmentalScores_ZoneId_Date
    ON EnvironmentalScores (ZoneId, ScoreDate DESC)
    INCLUDE (OverallScore, RoadQualityScore, CleanlinessScore, GreenCoverScore);

CREATE NONCLUSTERED INDEX IX_EnvironmentalScores_OverallScore
    ON EnvironmentalScores (OverallScore DESC, ScoreDate DESC)
    INCLUDE (ZoneId);
