-- SmartCity DB: Notifications and AuditLogs
-- Version: 006

CREATE TABLE Notifications (
    Id                  UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    UserId              UNIQUEIDENTIFIER    NOT NULL,
    Title               NVARCHAR(300)       NOT NULL,
    Message             NVARCHAR(2000)      NOT NULL,
    Type                INT                 NOT NULL,
    RelatedEntityId     UNIQUEIDENTIFIER    NULL,
    RelatedEntityType   NVARCHAR(100)       NULL,
    IsRead              BIT                 NOT NULL DEFAULT 0,
    IsPushSent          BIT                 NOT NULL DEFAULT 0,
    IsEmailSent         BIT                 NOT NULL DEFAULT 0,
    ReadAt              DATETIME2           NULL,
    CreatedAt           DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    CreatedBy           NVARCHAR(256)       NOT NULL DEFAULT 'system',
    IsDeleted           BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_Notifications PRIMARY KEY (Id),
    CONSTRAINT FK_Notifications_User FOREIGN KEY (UserId) REFERENCES Users(Id)
);

CREATE INDEX IX_Notif_User    ON Notifications (UserId, IsRead)   WHERE IsDeleted = 0;
CREATE INDEX IX_Notif_Type    ON Notifications (Type)             WHERE IsDeleted = 0;
CREATE INDEX IX_Notif_Created ON Notifications (CreatedAt DESC)   WHERE IsDeleted = 0;

-- ─────────────────────────────────────────────────────────────────────────────

CREATE TABLE AuditLogs (
    Id              UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    Action          NVARCHAR(200)       NOT NULL,
    EntityType      NVARCHAR(100)       NOT NULL,
    EntityId        NVARCHAR(100)       NULL,
    UserId          NVARCHAR(100)       NULL,
    UserEmail       NVARCHAR(256)       NULL,
    IpAddress       NVARCHAR(50)        NULL,
    OldValues       NVARCHAR(MAX)       NULL,
    NewValues       NVARCHAR(MAX)       NULL,
    Timestamp       DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    IsSuccess       BIT                 NOT NULL DEFAULT 1,
    ErrorMessage    NVARCHAR(2000)      NULL,

    CONSTRAINT PK_AuditLogs PRIMARY KEY (Id)
);

CREATE INDEX IX_Audit_EntityType ON AuditLogs (EntityType, EntityId);
CREATE INDEX IX_Audit_UserId     ON AuditLogs (UserId);
CREATE INDEX IX_Audit_Timestamp  ON AuditLogs (Timestamp DESC);

PRINT 'Tables Notifications and AuditLogs created.';
