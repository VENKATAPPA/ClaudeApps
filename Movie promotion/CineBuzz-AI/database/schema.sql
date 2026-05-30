-- CineBuzz AI Database Schema
-- SQL Server 2019+

-- Create Database
CREATE DATABASE CineBuzzAI;
GO

USE CineBuzzAI;
GO

-- Enable Full-Text Search
EXEC sp_fulltext_database 'enable';
GO

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

CREATE TABLE [Users] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [Email] NVARCHAR(256) NOT NULL UNIQUE,
    [Username] NVARCHAR(128) NOT NULL UNIQUE,
    [FullName] NVARCHAR(256) NOT NULL,
    [PasswordHash] NVARCHAR(MAX) NOT NULL,
    [Avatar] NVARCHAR(500),
    [Role] NVARCHAR(50) NOT NULL DEFAULT 'VIEWER',
    [SubscriptionPlan] NVARCHAR(50) NOT NULL DEFAULT 'FREE',
    [EmailVerified] BIT NOT NULL DEFAULT 0,
    [LastLoginAt] DATETIME2,
    [IsActive] BIT NOT NULL DEFAULT 1,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0
);

CREATE INDEX [IX_Users_Email] ON [Users]([Email]);
CREATE INDEX [IX_Users_Username] ON [Users]([Username]);
CREATE INDEX [IX_Users_Role] ON [Users]([Role]);
GO

-- ============================================
-- MOVIES
-- ============================================

CREATE TABLE [Movies] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [Title] NVARCHAR(500) NOT NULL,
    [Description] NVARCHAR(MAX),
    [ReleaseDate] DATETIME2 NOT NULL,
    [Genre] NVARCHAR(500),
    [PosterUrl] NVARCHAR(500),
    [BannerUrl] NVARCHAR(500),
    [UserId] NVARCHAR(36) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([UserId]) REFERENCES [Users]([Id])
);

CREATE INDEX [IX_Movies_UserId] ON [Movies]([UserId]);
CREATE INDEX [IX_Movies_ReleaseDate] ON [Movies]([ReleaseDate]);
GO

-- ============================================
-- PROJECTS
-- ============================================

CREATE TABLE [Projects] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [MovieId] NVARCHAR(36) NOT NULL,
    [Name] NVARCHAR(500) NOT NULL,
    [Description] NVARCHAR(MAX),
    [Status] NVARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    [UserId] NVARCHAR(36) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([MovieId]) REFERENCES [Movies]([Id]),
    FOREIGN KEY ([UserId]) REFERENCES [Users]([Id])
);

CREATE INDEX [IX_Projects_MovieId] ON [Projects]([MovieId]);
CREATE INDEX [IX_Projects_UserId] ON [Projects]([UserId]);
CREATE INDEX [IX_Projects_Status] ON [Projects]([Status]);
GO

-- ============================================
-- VIDEO ASSETS
-- ============================================

CREATE TABLE [VideoAssets] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [ProjectId] NVARCHAR(36) NOT NULL,
    [FileName] NVARCHAR(500) NOT NULL,
    [FileSize] BIGINT NOT NULL,
    [Duration] FLOAT NOT NULL,
    [MimeType] NVARCHAR(100) NOT NULL,
    [StorageUrl] NVARCHAR(500) NOT NULL,
    [ThumbnailUrl] NVARCHAR(500),
    [Status] NVARCHAR(50) NOT NULL DEFAULT 'UPLOADING',
    [ProcessingProgress] INT NOT NULL DEFAULT 0,
    [Metadata] NVARCHAR(MAX),
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([ProjectId]) REFERENCES [Projects]([Id])
);

CREATE INDEX [IX_VideoAssets_ProjectId] ON [VideoAssets]([ProjectId]);
CREATE INDEX [IX_VideoAssets_Status] ON [VideoAssets]([Status]);
GO

-- ============================================
-- SCENE DETECTION
-- ============================================

CREATE TABLE [SceneDetections] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [AssetId] NVARCHAR(36) NOT NULL,
    [Type] NVARCHAR(50) NOT NULL,
    [StartTime] FLOAT NOT NULL,
    [EndTime] FLOAT NOT NULL,
    [Confidence] REAL NOT NULL,
    [Description] NVARCHAR(MAX),
    [EmotionalScore] REAL,
    [ViralScore] REAL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([AssetId]) REFERENCES [VideoAssets]([Id])
);

CREATE INDEX [IX_SceneDetections_AssetId] ON [SceneDetections]([AssetId]);
CREATE INDEX [IX_SceneDetections_Type] ON [SceneDetections]([Type]);
GO

-- ============================================
-- AI JOBS
-- ============================================

CREATE TABLE [AIJobs] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [ProjectId] NVARCHAR(36) NOT NULL,
    [Type] NVARCHAR(100) NOT NULL,
    [Status] NVARCHAR(50) NOT NULL DEFAULT 'QUEUED',
    [Progress] INT NOT NULL DEFAULT 0,
    [InputParameters] NVARCHAR(MAX),
    [OutputData] NVARCHAR(MAX),
    [ErrorMessage] NVARCHAR(MAX),
    [EstimatedTime] INT,
    [ActualTime] INT,
    [CompletedAt] DATETIME2,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([ProjectId]) REFERENCES [Projects]([Id])
);

CREATE INDEX [IX_AIJobs_ProjectId] ON [AIJobs]([ProjectId]);
CREATE INDEX [IX_AIJobs_Status] ON [AIJobs]([Status]);
CREATE INDEX [IX_AIJobs_Type] ON [AIJobs]([Type]);
GO

-- ============================================
-- GENERATED CAPTIONS
-- ============================================

CREATE TABLE [GeneratedCaptions] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [ProjectId] NVARCHAR(36) NOT NULL,
    [Type] NVARCHAR(50) NOT NULL,
    [Language] NVARCHAR(50) NOT NULL,
    [Content] NVARCHAR(MAX) NOT NULL,
    [ViralScore] REAL NOT NULL,
    [EngagementPrediction] REAL NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([ProjectId]) REFERENCES [Projects]([Id])
);

CREATE INDEX [IX_GeneratedCaptions_ProjectId] ON [GeneratedCaptions]([ProjectId]);
CREATE INDEX [IX_GeneratedCaptions_Type] ON [GeneratedCaptions]([Type]);
CREATE INDEX [IX_GeneratedCaptions_Language] ON [GeneratedCaptions]([Language]);
GO

-- ============================================
-- GENERATED HASHTAGS
-- ============================================

CREATE TABLE [GeneratedHashtags] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [ProjectId] NVARCHAR(36) NOT NULL,
    [Tags] NVARCHAR(MAX) NOT NULL,
    [Category] NVARCHAR(50) NOT NULL,
    [Trending] BIT NOT NULL DEFAULT 0,
    [SearchVolume] INT,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([ProjectId]) REFERENCES [Projects]([Id])
);

CREATE INDEX [IX_GeneratedHashtags_ProjectId] ON [GeneratedHashtags]([ProjectId]);
CREATE INDEX [IX_GeneratedHashtags_Category] ON [GeneratedHashtags]([Category]);
GO

-- ============================================
-- GENERATED POSTERS
-- ============================================

CREATE TABLE [GeneratedPosters] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [ProjectId] NVARCHAR(36) NOT NULL,
    [Type] NVARCHAR(50) NOT NULL,
    [ImageUrl] NVARCHAR(500) NOT NULL,
    [ThumbnailUrl] NVARCHAR(500),
    [Resolution] NVARCHAR(50) NOT NULL,
    [FileSize] BIGINT NOT NULL,
    [AIScore] REAL NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([ProjectId]) REFERENCES [Projects]([Id])
);

CREATE INDEX [IX_GeneratedPosters_ProjectId] ON [GeneratedPosters]([ProjectId]);
CREATE INDEX [IX_GeneratedPosters_Type] ON [GeneratedPosters]([Type]);
GO

-- ============================================
-- SOCIAL POSTS
-- ============================================

CREATE TABLE [SocialPosts] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [ProjectId] NVARCHAR(36) NOT NULL,
    [Platform] NVARCHAR(50) NOT NULL,
    [Content] NVARCHAR(MAX) NOT NULL,
    [MediaUrls] NVARCHAR(MAX),
    [Status] NVARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    [ScheduledTime] DATETIME2,
    [PublishedTime] DATETIME2,
    [EngagementData] NVARCHAR(MAX),
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([ProjectId]) REFERENCES [Projects]([Id])
);

CREATE INDEX [IX_SocialPosts_ProjectId] ON [SocialPosts]([ProjectId]);
CREATE INDEX [IX_SocialPosts_Platform] ON [SocialPosts]([Platform]);
CREATE INDEX [IX_SocialPosts_Status] ON [SocialPosts]([Status]);
GO

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE [Notifications] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [UserId] NVARCHAR(36) NOT NULL,
    [Type] NVARCHAR(50) NOT NULL,
    [Title] NVARCHAR(500) NOT NULL,
    [Message] NVARCHAR(MAX) NOT NULL,
    [Data] NVARCHAR(MAX),
    [Read] BIT NOT NULL DEFAULT 0,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([UserId]) REFERENCES [Users]([Id])
);

CREATE INDEX [IX_Notifications_UserId] ON [Notifications]([UserId]);
CREATE INDEX [IX_Notifications_Read] ON [Notifications]([Read]);
GO

-- ============================================
-- AUDIT LOGS
-- ============================================

CREATE TABLE [AuditLogs] (
    [Id] NVARCHAR(36) PRIMARY KEY,
    [UserId] NVARCHAR(36),
    [Action] NVARCHAR(256) NOT NULL,
    [Entity] NVARCHAR(256) NOT NULL,
    [EntityId] NVARCHAR(36) NOT NULL,
    [OldValues] NVARCHAR(MAX),
    [NewValues] NVARCHAR(MAX),
    [IpAddress] NVARCHAR(45) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [CreatedBy] NVARCHAR(256),
    [UpdatedBy] NVARCHAR(256),
    [IsDeleted] BIT NOT NULL DEFAULT 0,
    FOREIGN KEY ([UserId]) REFERENCES [Users]([Id])
);

CREATE INDEX [IX_AuditLogs_UserId] ON [AuditLogs]([UserId]);
CREATE INDEX [IX_AuditLogs_Entity] ON [AuditLogs]([Entity]);
CREATE INDEX [IX_AuditLogs_CreatedAt] ON [AuditLogs]([CreatedAt]);
GO

-- ============================================
-- VIEWS FOR ANALYTICS
-- ============================================

CREATE VIEW vw_ProjectAnalytics AS
SELECT 
    p.[Id] AS ProjectId,
    p.[Name] AS ProjectName,
    COUNT(DISTINCT s.[Id]) AS TotalSocialPosts,
    COUNT(DISTINCT gp.[Id]) AS TotalPosters,
    COUNT(DISTINCT gc.[Id]) AS TotalCaptions,
    COUNT(DISTINCT gh.[Id]) AS TotalHashtags,
    p.[CreatedAt] AS ProjectCreatedAt
FROM [Projects] p
LEFT JOIN [SocialPosts] s ON p.[Id] = s.[ProjectId]
LEFT JOIN [GeneratedPosters] gp ON p.[Id] = gp.[ProjectId]
LEFT JOIN [GeneratedCaptions] gc ON p.[Id] = gc.[ProjectId]
LEFT JOIN [GeneratedHashtags] gh ON p.[Id] = gh.[ProjectId]
WHERE p.[IsDeleted] = 0
GROUP BY p.[Id], p.[Name], p.[CreatedAt];
GO

-- ============================================
-- STORED PROCEDURES
-- ============================================

CREATE PROCEDURE sp_GetUserProjects
    @UserId NVARCHAR(36),
    @PageNumber INT = 1,
    @PageSize INT = 10
AS
BEGIN
    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;
    
    SELECT 
        [Id],
        [MovieId],
        [Name],
        [Description],
        [Status],
        [UserId],
        [CreatedAt],
        [UpdatedAt]
    FROM [Projects]
    WHERE [UserId] = @UserId AND [IsDeleted] = 0
    ORDER BY [CreatedAt] DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
    
    SELECT COUNT(*) AS TotalCount
    FROM [Projects]
    WHERE [UserId] = @UserId AND [IsDeleted] = 0;
END;
GO

CREATE PROCEDURE sp_GetProjectWithAssets
    @ProjectId NVARCHAR(36)
AS
BEGIN
    SELECT 
        p.[Id],
        p.[MovieId],
        p.[Name],
        p.[Description],
        p.[Status],
        p.[CreatedAt],
        p.[UpdatedAt]
    FROM [Projects] p
    WHERE p.[Id] = @ProjectId AND p.[IsDeleted] = 0;
    
    SELECT 
        [Id],
        [FileName],
        [Duration],
        [Status],
        [ProcessingProgress],
        [StorageUrl],
        [ThumbnailUrl]
    FROM [VideoAssets]
    WHERE [ProjectId] = @ProjectId AND [IsDeleted] = 0;
END;
GO

-- ============================================
-- DEFAULT DATA
-- ============================================

-- Create test user
INSERT INTO [Users] (
    [Id], [Email], [Username], [FullName], [PasswordHash], [Role], [SubscriptionPlan]
)
VALUES (
    NEWID(), 
    'admin@cinebuzz.com', 
    'admin', 
    'Admin User',
    'hashed_password_here',
    'ADMIN',
    'ENTERPRISE'
);
GO

PRINT 'Database setup completed successfully!';
