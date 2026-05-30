-- SmartCity DB: Tree Detections Table
-- Version: 005

CREATE TABLE TreeDetections (
    Id                      UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    Species                 NVARCHAR(200)       NULL,
    Status                  INT                 NOT NULL,  -- TreeStatus enum
    HealthScore             INT                 NOT NULL DEFAULT 4,
    CanopyDiameterMeters    FLOAT               NOT NULL DEFAULT 0,
    EstimatedHeightMeters   FLOAT               NOT NULL DEFAULT 0,
    AiConfidenceScore       FLOAT               NOT NULL DEFAULT 0,
    ImageUrl                NVARCHAR(1024)      NULL,
    WardName                NVARCHAR(200)       NULL,
    MunicipalZoneId         NVARCHAR(100)       NULL,
    DetectedByUserId        UNIQUEIDENTIFIER    NULL,
    RequiresAttention       BIT                 NOT NULL DEFAULT 0,
    AttentionReason         NVARCHAR(500)       NULL,
    CreatedAt               DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt               DATETIME2           NULL,
    CreatedBy               NVARCHAR(256)       NOT NULL DEFAULT 'system',
    UpdatedBy               NVARCHAR(256)       NULL,
    IsDeleted               BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_TreeDetections PRIMARY KEY (Id),
    CONSTRAINT FK_Trees_User FOREIGN KEY (DetectedByUserId) REFERENCES Users(Id)
);

CREATE INDEX IX_Trees_Ward      ON TreeDetections (WardName)          WHERE IsDeleted = 0;
CREATE INDEX IX_Trees_Status    ON TreeDetections (Status)            WHERE IsDeleted = 0;
CREATE INDEX IX_Trees_Attention ON TreeDetections (RequiresAttention) WHERE IsDeleted = 0;

PRINT 'Table TreeDetections created.';
