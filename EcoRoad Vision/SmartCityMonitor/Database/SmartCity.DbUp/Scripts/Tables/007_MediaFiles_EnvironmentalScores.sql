-- SmartCity DB: MediaFiles and EnvironmentalScores
-- Version: 007

CREATE TABLE MediaFiles (
    Id                  UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    FileName            NVARCHAR(500)       NOT NULL,
    BlobUrl             NVARCHAR(1024)      NOT NULL,
    ThumbnailUrl        NVARCHAR(1024)      NULL,
    ContentType         NVARCHAR(100)       NOT NULL,
    FileSizeBytes       BIGINT              NOT NULL DEFAULT 0,
    RelatedEntityId     UNIQUEIDENTIFIER    NULL,
    RelatedEntityType   NVARCHAR(100)       NULL,
    UploadedByUserId    UNIQUEIDENTIFIER    NULL,
    IsProcessed         BIT                 NOT NULL DEFAULT 0,
    AiJobId             NVARCHAR(200)       NULL,
    CreatedAt           DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    CreatedBy           NVARCHAR(256)       NOT NULL DEFAULT 'system',
    IsDeleted           BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_MediaFiles PRIMARY KEY (Id)
);

CREATE INDEX IX_Media_Entity  ON MediaFiles (RelatedEntityId, RelatedEntityType) WHERE IsDeleted = 0;
CREATE INDEX IX_Media_Processed ON MediaFiles (IsProcessed) WHERE IsDeleted = 0;

-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE EnvironmentalScores (
    Id                      UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    WardName                NVARCHAR(200)       NOT NULL,
    MunicipalZoneId         NVARCHAR(100)       NOT NULL,
    RoadQualityScore        FLOAT               NOT NULL DEFAULT 0,
    CleanlinessScore        FLOAT               NOT NULL DEFAULT 0,
    GreenCoverScore         FLOAT               NOT NULL DEFAULT 0,
    InfrastructureScore     FLOAT               NOT NULL DEFAULT 0,
    OverallScore            FLOAT               NOT NULL DEFAULT 0,
    TotalRoadIssues         INT                 NOT NULL DEFAULT 0,
    ResolvedRoadIssues      INT                 NOT NULL DEFAULT 0,
    TotalGarbageReports     INT                 NOT NULL DEFAULT 0,
    ResolvedGarbageReports  INT                 NOT NULL DEFAULT 0,
    TotalTreeCount          INT                 NOT NULL DEFAULT 0,
    HealthyTreeCount        INT                 NOT NULL DEFAULT 0,
    ScoreGrade              NVARCHAR(5)         NOT NULL DEFAULT 'C',
    PreviousGrade           NVARCHAR(5)         NULL,
    ScoreChange             FLOAT               NOT NULL DEFAULT 0,
    ScoredAt                DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    CreatedAt               DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    CreatedBy               NVARCHAR(256)       NOT NULL DEFAULT 'system',
    IsDeleted               BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_EnvironmentalScores PRIMARY KEY (Id)
);

CREATE INDEX IX_EnvScore_Ward    ON EnvironmentalScores (WardName, ScoredAt DESC) WHERE IsDeleted = 0;
CREATE INDEX IX_EnvScore_Overall ON EnvironmentalScores (OverallScore DESC)       WHERE IsDeleted = 0;

-- MunicipalZones lookup table
CREATE TABLE MunicipalZones (
    Id              NVARCHAR(100)   NOT NULL,
    Name            NVARCHAR(200)   NOT NULL,
    City            NVARCHAR(200)   NOT NULL,
    State           NVARCHAR(200)   NULL,
    ContactEmail    NVARCHAR(256)   NULL,
    ContactPhone    NVARCHAR(20)    NULL,
    IsActive        BIT             NOT NULL DEFAULT 1,
    CreatedAt       DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_MunicipalZones PRIMARY KEY (Id)
);

PRINT 'Tables MediaFiles, EnvironmentalScores, MunicipalZones created.';
