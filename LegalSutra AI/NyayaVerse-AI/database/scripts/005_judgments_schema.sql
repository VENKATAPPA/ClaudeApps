-- =============================================================================
-- NyayaVerse AI — Judgments & Legal Acts Schema
-- =============================================================================

USE NyayaVerseJudgments;
GO

CREATE SCHEMA legal;
GO

-- ── Supreme Court Judgments ───────────────────────────────────────────────────
CREATE TABLE legal.Judgments (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    CaseName NVARCHAR(500) NOT NULL,
    Citation NVARCHAR(200),
    CourtName NVARCHAR(200) NOT NULL,
    CourtLevel NVARCHAR(100) NOT NULL,
    JudgmentDate DATE,
    Bench NVARCHAR(500),
    Petitioner NVARCHAR(500),
    Respondent NVARCHAR(500),
    Summary NVARCHAR(MAX),
    RatioDecidendi NVARCHAR(MAX),
    ObiterDicta NVARCHAR(MAX),
    LegalPrinciples NVARCHAR(MAX),
    SectionsReferred NVARCHAR(500),
    RelatedCases NVARCHAR(MAX),
    Outcome NVARCHAR(200),
    PdfUrl NVARCHAR(500),
    FullTextUrl NVARCHAR(500),
    IsLandmark BIT DEFAULT 0,
    ViewCount INT DEFAULT 0,
    VectorEmbeddingId NVARCHAR(100),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2,
    INDEX IX_Judgments_Date (JudgmentDate DESC),
    INDEX IX_Judgments_CourtLevel (CourtLevel),
    INDEX IX_Judgments_IsLandmark (IsLandmark),
    FULLTEXT INDEX ON [Judgments](CaseName, Summary)
);

-- ── Constitution Articles ─────────────────────────────────────────────────────
CREATE TABLE legal.ConstitutionArticles (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    ArticleNumber INT NOT NULL UNIQUE,
    Title NVARCHAR(500) NOT NULL,
    PartNumber NVARCHAR(20),
    PartTitle NVARCHAR(200),
    Content NVARCHAR(MAX) NOT NULL,
    Amendments NVARCHAR(MAX),
    RelatedArticles NVARCHAR(200),
    LandmarkCases NVARCHAR(MAX),
    PlainLanguageExplanation NVARCHAR(MAX),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2,
    INDEX IX_ConstitutionArticles_PartNumber (PartNumber)
);

-- ── Legal Acts ────────────────────────────────────────────────────────────────
CREATE TABLE legal.LegalActs (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    ActName NVARCHAR(500) NOT NULL,
    ShortTitle NVARCHAR(200),
    ActNumber NVARCHAR(50),
    Year INT,
    Ministry NVARCHAR(300),
    Category NVARCHAR(200),
    Description NVARCHAR(2000),
    GazetteDate DATE,
    Commencement DATE,
    IsActive BIT DEFAULT 1,
    IsAmended BIT DEFAULT 0,
    LastAmendedYear INT,
    PdfUrl NVARCHAR(500),
    IndiaCodeUrl NVARCHAR(500),
    VectorEmbeddingId NVARCHAR(100),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_LegalActs_Year (Year),
    INDEX IX_LegalActs_Category (Category),
    INDEX IX_LegalActs_IsActive (IsActive)
);

-- ── Legal Act Sections ────────────────────────────────────────────────────────
CREATE TABLE legal.ActSections (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    ActId UNIQUEIDENTIFIER NOT NULL REFERENCES legal.LegalActs(Id),
    SectionNumber NVARCHAR(20) NOT NULL,
    Title NVARCHAR(500),
    Content NVARCHAR(MAX) NOT NULL,
    SubSections NVARCHAR(MAX),
    PlainLanguage NVARCHAR(MAX),
    RelatedSections NVARCHAR(200),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_ActSections_ActId (ActId),
    INDEX IX_ActSections_SectionNumber (ActId, SectionNumber)
);

-- ── Gazette Notifications ─────────────────────────────────────────────────────
CREATE TABLE legal.GazetteNotifications (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    Title NVARCHAR(1000) NOT NULL,
    NotificationNumber NVARCHAR(200),
    PublishedDate DATE,
    Ministry NVARCHAR(300),
    Department NVARCHAR(300),
    GazetteType NVARCHAR(100),
    Category NVARCHAR(200),
    Summary NVARCHAR(MAX),
    PdfUrl NVARCHAR(500),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_Gazette_PublishedDate (PublishedDate DESC)
);

PRINT 'Judgments and Legal Acts schema created successfully.';
GO
