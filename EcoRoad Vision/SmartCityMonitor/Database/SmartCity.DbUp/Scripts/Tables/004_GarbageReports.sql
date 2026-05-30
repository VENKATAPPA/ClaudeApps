-- SmartCity DB: Garbage Reports Table
-- Version: 004

CREATE TABLE GarbageReports (
    Id                      UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    GarbageType             INT                 NOT NULL,  -- GarbageType enum
    Severity                INT                 NOT NULL,
    Status                  INT                 NOT NULL DEFAULT 1,
    EstimatedAreaSqMeters   FLOAT               NOT NULL DEFAULT 0,
    AiConfidenceScore       FLOAT               NOT NULL DEFAULT 0,
    ImageUrl                NVARCHAR(1024)      NULL,
    Address                 NVARCHAR(500)       NULL,
    WardName                NVARCHAR(200)       NULL,
    MunicipalZoneId         NVARCHAR(100)       NULL,
    ReportedByUserId        UNIQUEIDENTIFIER    NULL,
    AssignedToUserId        UNIQUEIDENTIFIER    NULL,
    CollectedAt             DATETIME2           NULL,
    IsRecurringHotspot      BIT                 NOT NULL DEFAULT 0,
    RecurrenceCount         INT                 NOT NULL DEFAULT 0,
    CreatedAt               DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt               DATETIME2           NULL,
    CreatedBy               NVARCHAR(256)       NOT NULL DEFAULT 'system',
    UpdatedBy               NVARCHAR(256)       NULL,
    IsDeleted               BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_GarbageReports PRIMARY KEY (Id),
    CONSTRAINT FK_GarbageReports_Reporter FOREIGN KEY (ReportedByUserId) REFERENCES Users(Id)
);

CREATE INDEX IX_Garbage_Ward   ON GarbageReports (WardName) WHERE IsDeleted = 0;
CREATE INDEX IX_Garbage_Status ON GarbageReports (Status)   WHERE IsDeleted = 0;
CREATE INDEX IX_Garbage_Hotspot ON GarbageReports (IsRecurringHotspot) WHERE IsDeleted = 0;

PRINT 'Table GarbageReports created.';
