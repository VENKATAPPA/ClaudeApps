-- =============================================================================
-- NyayaVerse AI — Master SQL Server Database Schema
-- Run in order: 001 → 002 → 003 ...
-- =============================================================================

USE master;
GO

-- Create databases for each microservice
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseIdentity')
    CREATE DATABASE NyayaVerseIdentity;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseUsers')
    CREATE DATABASE NyayaVerseUsers;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseAIChat')
    CREATE DATABASE NyayaVerseAIChat;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseAI')
    CREATE DATABASE NyayaVerseAI;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseLegalSearch')
    CREATE DATABASE NyayaVerseLegalSearch;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseJudgments')
    CREATE DATABASE NyayaVerseJudgments;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseAnalytics')
    CREATE DATABASE NyayaVerseAnalytics;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'NyayaVerseAudit')
    CREATE DATABASE NyayaVerseAudit;
GO

PRINT 'All NyayaVerse databases created successfully.';
GO
