-- SmartCity DB: Road Issues Table
-- Version: 003

CREATE TABLE RoadIssues (
    Id                  UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    Title               NVARCHAR(300)       NOT NULL,
    Description         NVARCHAR(2000)      NULL,
    Type                INT                 NOT NULL,   -- IssueType enum
    Severity            INT                 NOT NULL,   -- IssueSeverity enum
    Status              INT                 NOT NULL DEFAULT 1,  -- IssueStatus enum
    Address             NVARCHAR(500)       NULL,
    WardName            NVARCHAR(200)       NULL,
    MunicipalZoneId     NVARCHAR(100)       NULL,
    ReportedByUserId    UNIQUEIDENTIFIER    NULL,
    AssignedToUserId    UNIQUEIDENTIFIER    NULL,
    AssignedDepartment  NVARCHAR(200)       NULL,
    AiConfidenceScore   FLOAT               NOT NULL DEFAULT 0,
    AiModelVersion      NVARCHAR(100)       NULL,
    IsAiDetected        BIT                 NOT NULL DEFAULT 0,
    IsDuplicate         BIT                 NOT NULL DEFAULT 0,
    DuplicateOfIssueId  UNIQUEIDENTIFIER    NULL,
    UpvoteCount         INT                 NOT NULL DEFAULT 0,
    ResolvedAt          DATETIME2           NULL,
    DueDate             DATETIME2           NULL,
    ResolutionNotes     NVARCHAR(2000)      NULL,
    ImageUrl            NVARCHAR(1024)      NULL,
    ThumbnailUrl        NVARCHAR(1024)      NULL,
    VideoUrl            NVARCHAR(1024)      NULL,
    CreatedAt           DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt           DATETIME2           NULL,
    CreatedBy           NVARCHAR(256)       NOT NULL DEFAULT 'system',
    UpdatedBy           NVARCHAR(256)       NULL,
    IsDeleted           BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_RoadIssues PRIMARY KEY (Id),
    CONSTRAINT FK_RoadIssues_Reporter FOREIGN KEY (ReportedByUserId) REFERENCES Users(Id),
    CONSTRAINT FK_RoadIssues_Assignee FOREIGN KEY (AssignedToUserId)  REFERENCES Users(Id)
);

CREATE INDEX IX_RoadIssues_Type       ON RoadIssues (Type)           WHERE IsDeleted = 0;
CREATE INDEX IX_RoadIssues_Status     ON RoadIssues (Status)         WHERE IsDeleted = 0;
CREATE INDEX IX_RoadIssues_Severity   ON RoadIssues (Severity)       WHERE IsDeleted = 0;
CREATE INDEX IX_RoadIssues_Ward       ON RoadIssues (WardName)       WHERE IsDeleted = 0;
CREATE INDEX IX_RoadIssues_Zone       ON RoadIssues (MunicipalZoneId)WHERE IsDeleted = 0;
CREATE INDEX IX_RoadIssues_CreatedAt  ON RoadIssues (CreatedAt DESC) WHERE IsDeleted = 0;
CREATE INDEX IX_RoadIssues_Reporter   ON RoadIssues (ReportedByUserId) WHERE IsDeleted = 0;

PRINT 'Table RoadIssues created.';
