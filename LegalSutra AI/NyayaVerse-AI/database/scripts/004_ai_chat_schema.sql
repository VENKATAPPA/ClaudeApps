-- =============================================================================
-- NyayaVerse AI — AI Chat Sessions & Messages Schema
-- =============================================================================

USE NyayaVerseAIChat;
GO

CREATE SCHEMA chat;
GO

-- ── Chat Sessions ─────────────────────────────────────────────────────────────
CREATE TABLE chat.Sessions (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    Title NVARCHAR(200) DEFAULT 'New Legal Conversation',
    Language NVARCHAR(10) DEFAULT 'en',
    Status NVARCHAR(50) DEFAULT 'Active',
    CaseContext NVARCHAR(MAX),
    TotalTokensUsed INT DEFAULT 0,
    TotalMessages INT DEFAULT 0,
    LastMessageAt DATETIME2,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2,
    INDEX IX_Sessions_UserId (UserId),
    INDEX IX_Sessions_CreatedAt (CreatedAt DESC),
    INDEX IX_Sessions_Status (Status)
);

-- ── Chat Messages ─────────────────────────────────────────────────────────────
CREATE TABLE chat.Messages (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    SessionId UNIQUEIDENTIFIER NOT NULL REFERENCES chat.Sessions(Id) ON DELETE CASCADE,
    Role NVARCHAR(20) NOT NULL CHECK (Role IN ('user', 'assistant', 'system')),
    Content NVARCHAR(MAX) NOT NULL,
    TokenCount INT DEFAULT 0,
    ConfidenceScore FLOAT,
    Citations NVARCHAR(MAX),
    ModelUsed NVARCHAR(100),
    LatencyMs BIGINT,
    Category NVARCHAR(100) DEFAULT 'General',
    IsFlagged BIT DEFAULT 0,
    FlagReason NVARCHAR(500),
    Language NVARCHAR(10) DEFAULT 'en',
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_Messages_SessionId (SessionId),
    INDEX IX_Messages_CreatedAt (CreatedAt),
    INDEX IX_Messages_Category (Category)
);

-- ── AI Drafts (Bail applications, Legal notices, etc.) ───────────────────────
CREATE TABLE chat.LegalDrafts (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    SessionId UNIQUEIDENTIFIER REFERENCES chat.Sessions(Id),
    DocumentType NVARCHAR(100) NOT NULL,
    Title NVARCHAR(500),
    Content NVARCHAR(MAX) NOT NULL,
    Parameters NVARCHAR(MAX),
    Language NVARCHAR(10) DEFAULT 'en',
    IsFinalized BIT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2,
    INDEX IX_LegalDrafts_UserId (UserId),
    INDEX IX_LegalDrafts_DocumentType (DocumentType)
);

-- ── Voice Transcriptions ──────────────────────────────────────────────────────
CREATE TABLE chat.VoiceTranscriptions (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    SessionId UNIQUEIDENTIFIER REFERENCES chat.Sessions(Id),
    UserId UNIQUEIDENTIFIER NOT NULL,
    AudioUrl NVARCHAR(500),
    TranscribedText NVARCHAR(MAX),
    Language NVARCHAR(10),
    Confidence FLOAT,
    DurationSeconds INT,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

PRINT 'AI Chat schema created successfully.';
GO
