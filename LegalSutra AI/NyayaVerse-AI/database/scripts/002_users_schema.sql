-- =============================================================================
-- NyayaVerse AI — Users & Identity Schema
-- =============================================================================

USE NyayaVerseUsers;
GO

CREATE SCHEMA users;
GO

-- ── User Profiles ─────────────────────────────────────────────────────────────
CREATE TABLE users.UserProfiles (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    IdentityUserId UNIQUEIDENTIFIER NOT NULL UNIQUE,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(256) NOT NULL,
    PhoneNumber NVARCHAR(20),
    UserType NVARCHAR(50) NOT NULL DEFAULT 'Citizen',
    ProfilePictureUrl NVARCHAR(500),
    Bio NVARCHAR(1000),
    PreferredLanguage NVARCHAR(10) DEFAULT 'en',
    State NVARCHAR(100),
    District NVARCHAR(100),
    IsActive BIT NOT NULL DEFAULT 1,
    IsVerified BIT NOT NULL DEFAULT 0,
    VerificationStatus NVARCHAR(50) DEFAULT 'Pending',
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME2,
    LastLoginAt DATETIME2,
    INDEX IX_UserProfiles_Email (Email),
    INDEX IX_UserProfiles_UserType (UserType),
    INDEX IX_UserProfiles_IsVerified (IsVerified)
);

-- ── Lawyer Profiles ───────────────────────────────────────────────────────────
CREATE TABLE users.LawyerProfiles (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL REFERENCES users.UserProfiles(Id),
    BarCouncilNumber NVARCHAR(100) NOT NULL,
    BarCouncilState NVARCHAR(100) NOT NULL,
    EnrollmentDate DATE,
    SpecializationAreas NVARCHAR(500),
    CourtsPracticed NVARCHAR(500),
    YearsOfExperience INT DEFAULT 0,
    OfficeAddress NVARCHAR(500),
    OfficeCity NVARCHAR(100),
    ConsultationFee DECIMAL(10,2),
    IsAvailableOnline BIT DEFAULT 1,
    VerificationDocumentUrl NVARCHAR(500),
    VerifiedAt DATETIME2,
    VerifiedBy UNIQUEIDENTIFIER,
    RatingAvg FLOAT DEFAULT 0,
    TotalCases INT DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    UNIQUE (BarCouncilNumber),
    INDEX IX_LawyerProfiles_BarCouncil (BarCouncilNumber),
    INDEX IX_LawyerProfiles_City (OfficeCity)
);

-- ── Judge Profiles ────────────────────────────────────────────────────────────
CREATE TABLE users.JudgeProfiles (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL REFERENCES users.UserProfiles(Id),
    Designation NVARCHAR(200) NOT NULL,
    CourtId NVARCHAR(50),
    CourtName NVARCHAR(300),
    CourtLevel NVARCHAR(100),
    State NVARCHAR(100),
    AppointmentDate DATE,
    IsRetired BIT DEFAULT 0,
    VerificationDocumentUrl NVARCHAR(500),
    VerifiedAt DATETIME2,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

-- ── Lawyer Verifications ──────────────────────────────────────────────────────
CREATE TABLE users.VerificationRequests (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL REFERENCES users.UserProfiles(Id),
    UserType NVARCHAR(50) NOT NULL,
    DocumentType NVARCHAR(100) NOT NULL,
    DocumentUrl NVARCHAR(500) NOT NULL,
    Status NVARCHAR(50) DEFAULT 'Pending',
    ReviewedBy UNIQUEIDENTIFIER,
    ReviewedAt DATETIME2,
    RejectionReason NVARCHAR(500),
    SubmittedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    INDEX IX_VerificationRequests_Status (Status)
);

-- ── User Subscriptions ────────────────────────────────────────────────────────
CREATE TABLE users.Subscriptions (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWSEQUENTIALID(),
    UserId UNIQUEIDENTIFIER NOT NULL REFERENCES users.UserProfiles(Id),
    PlanName NVARCHAR(100) NOT NULL,
    PlanType NVARCHAR(50) NOT NULL,
    StartDate DATETIME2 NOT NULL,
    EndDate DATETIME2 NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    AIQueryLimit INT DEFAULT 100,
    AIQueriesUsed INT DEFAULT 0,
    Price DECIMAL(10,2),
    Currency NVARCHAR(10) DEFAULT 'INR',
    PaymentStatus NVARCHAR(50),
    CreatedAt DATETIME2 NOT NULL DEFAULT GETUTCDATE()
);

PRINT 'Users schema created successfully.';
GO
