-- =============================================================================
-- NyayaVerse AI — Cases, Hearings, Courts, Judgments Schema
-- =============================================================================

USE NyayaVerseAI;
GO

CREATE SCHEMA cases;
GO

-- ── Courts ────────────────────────────────────────────────────────────────────
CREATE TABLE cases.Courts (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    CourtCode NVARCHAR(50) NOT NULL UNIQUE,
    CourtName NVARCHAR(300) NOT NULL,
    CourtType NVARCHAR(100) NOT NULL,
    Level NVARCHAR(50) NOT NULL,
    State NVARCHAR(100),
    District NVARCHAR(100),
    Address NVARCHAR(500),
    Phone NVARCHAR(50),
    Website NVARCHAR(200),
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    INDEX IX_Courts_State (State),
    INDEX IX_Courts_CourtType (CourtType)
);

-- ── Cases ─────────────────────────────────────────────────────────────────────
CREATE TABLE cases.Cases (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    CnrNumber NVARCHAR(50) UNIQUE,
    CaseNumber NVARCHAR(100),
    CaseType NVARCHAR(100) NOT NULL,
    CourtId UNIQUEIDENTIFIER REFERENCES cases.Courts(Id),
    PetitionerName NVARCHAR(500),
    RespondentName NVARCHAR(500),
    PetitionerAdvocateId UNIQUEIDENTIFIER,
    RespondentAdvocateId UNIQUEIDENTIFIER,
    JudgeId UNIQUEIDENTIFIER,
    FilingDate DATE,
    Status NVARCHAR(100) DEFAULT 'Pending',
    Stage NVARCHAR(200),
    NextHearingDate DATE,
    DisposalDate DATE,
    DisposalType NVARCHAR(100),
    FirNumber NVARCHAR(100),
    PoliceStation NVARCHAR(200),
    Sections NVARCHAR(500),
    IsConfidential BIT DEFAULT 0,
    CreatedByUserId UNIQUEIDENTIFIER,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2,
    INDEX IX_Cases_CnrNumber (CnrNumber),
    INDEX IX_Cases_Status (Status),
    INDEX IX_Cases_CourtId (CourtId),
    INDEX IX_Cases_NextHearingDate (NextHearingDate)
);

-- ── Hearings ──────────────────────────────────────────────────────────────────
CREATE TABLE cases.Hearings (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    CaseId UNIQUEIDENTIFIER NOT NULL REFERENCES cases.Cases(Id),
    HearingDate DATE NOT NULL,
    HearingTime TIME,
    CourtRoom NVARCHAR(50),
    Purpose NVARCHAR(500),
    OrderText NVARCHAR(MAX),
    NextDate DATE,
    AttendancePetitioner BIT,
    AttendanceRespondent BIT,
    IsAdjourned BIT DEFAULT 0,
    AdjournmentReason NVARCHAR(500),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_Hearings_CaseId (CaseId),
    INDEX IX_Hearings_Date (HearingDate)
);

-- ── AI Case Analysis ──────────────────────────────────────────────────────────
CREATE TABLE cases.AICaseAnalyses (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    CaseId UNIQUEIDENTIFIER REFERENCES cases.Cases(Id),
    CaseTitle NVARCHAR(500) NOT NULL,
    CaseType NVARCHAR(100) NOT NULL,
    CaseDescription NVARCHAR(MAX),
    Status NVARCHAR(50) DEFAULT 'Processing',
    WinningProbability FLOAT,
    BailProbability FLOAT,
    SettlementProbability FLOAT,
    OverallRiskScore FLOAT,
    ConfidenceScore FLOAT,
    AISummary NVARCHAR(MAX),
    PositivePoints NVARCHAR(MAX),
    NegativePoints NVARCHAR(MAX),
    RiskFactors NVARCHAR(MAX),
    SimilarJudgments NVARCHAR(MAX),
    MissingEvidence NVARCHAR(MAX),
    ConstitutionalConflicts NVARCHAR(MAX),
    Recommendations NVARCHAR(MAX),
    ProcessingTimeMs BIGINT,
    CompletedAt DATETIME2,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_AICaseAnalyses_UserId (UserId),
    INDEX IX_AICaseAnalyses_CreatedAt (CreatedAt)
);

-- ── Legal Documents ───────────────────────────────────────────────────────────
CREATE TABLE cases.LegalDocuments (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    CaseId UNIQUEIDENTIFIER REFERENCES cases.Cases(Id),
    DocumentName NVARCHAR(500) NOT NULL,
    DocumentType NVARCHAR(100) NOT NULL,
    BlobUrl NVARCHAR(1000) NOT NULL,
    ContentType NVARCHAR(100),
    SizeBytes BIGINT,
    OcrText NVARCHAR(MAX),
    OcrConfidence FLOAT,
    IsScanned BIT DEFAULT 0,
    ExtractedFields NVARCHAR(MAX),
    AISummary NVARCHAR(MAX),
    UploadedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_LegalDocuments_UserId (UserId),
    INDEX IX_LegalDocuments_CaseId (CaseId),
    INDEX IX_LegalDocuments_DocumentType (DocumentType)
);

PRINT 'Cases schema created successfully.';
GO
