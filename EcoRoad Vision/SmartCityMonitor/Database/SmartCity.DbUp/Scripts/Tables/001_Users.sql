-- SmartCity DB: Users Table
-- Version: 001

CREATE TABLE Users (
    Id                  UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    Email               NVARCHAR(256)       NOT NULL,
    PasswordHash        NVARCHAR(512)       NOT NULL,
    FirstName           NVARCHAR(100)       NOT NULL,
    LastName            NVARCHAR(100)       NOT NULL,
    PhoneNumber         NVARCHAR(20)        NULL,
    AvatarUrl           NVARCHAR(1024)      NULL,
    Role                INT                 NOT NULL DEFAULT 1,   -- UserRole enum
    Status              INT                 NOT NULL DEFAULT 1,   -- UserStatus enum
    Department          NVARCHAR(200)       NULL,
    MunicipalZoneId     NVARCHAR(100)       NULL,
    ContributionScore   INT                 NOT NULL DEFAULT 0,
    TotalDetections     INT                 NOT NULL DEFAULT 0,
    DeviceToken         NVARCHAR(512)       NULL,
    RefreshToken        NVARCHAR(512)       NULL,
    RefreshTokenExpiry  DATETIME2           NULL,
    LastLoginAt         DATETIME2           NULL,
    CreatedAt           DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt           DATETIME2           NULL,
    CreatedBy           NVARCHAR(256)       NOT NULL DEFAULT 'system',
    UpdatedBy           NVARCHAR(256)       NULL,
    IsDeleted           BIT                 NOT NULL DEFAULT 0,

    CONSTRAINT PK_Users PRIMARY KEY (Id),
    CONSTRAINT UQ_Users_Email UNIQUE (Email)
);

CREATE INDEX IX_Users_Email      ON Users (Email) WHERE IsDeleted = 0;
CREATE INDEX IX_Users_Role       ON Users (Role)  WHERE IsDeleted = 0;
CREATE INDEX IX_Users_ZoneId     ON Users (MunicipalZoneId) WHERE IsDeleted = 0;
CREATE INDEX IX_Users_RefreshTok ON Users (RefreshToken) WHERE RefreshToken IS NOT NULL;

PRINT 'Table Users created.';
