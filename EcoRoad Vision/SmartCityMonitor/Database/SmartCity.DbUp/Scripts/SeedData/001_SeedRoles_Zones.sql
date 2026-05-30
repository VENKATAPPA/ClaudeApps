-- Seed Data: Municipal Zones and Admin User
-- Version: 001

-- Municipal Zones
INSERT INTO MunicipalZones (Id, Name, City, State, ContactEmail, IsActive) VALUES
    ('ZONE-NORTH',   'North Zone',   'SmartCity', 'StateX', 'north@smartcity.gov',   1),
    ('ZONE-SOUTH',   'South Zone',   'SmartCity', 'StateX', 'south@smartcity.gov',   1),
    ('ZONE-EAST',    'East Zone',    'SmartCity', 'StateX', 'east@smartcity.gov',    1),
    ('ZONE-WEST',    'West Zone',    'SmartCity', 'StateX', 'west@smartcity.gov',    1),
    ('ZONE-CENTRAL', 'Central Zone', 'SmartCity', 'StateX', 'central@smartcity.gov', 1);

-- Admin user (password: Admin@2024! — BCrypt hash)
INSERT INTO Users (Id, Email, PasswordHash, FirstName, LastName, Role, Status, CreatedBy)
VALUES (
    NEWID(),
    'admin@smartcity.gov',
    '$2a$12$KvuRShVFh.d6bIkXkiLiYerT/lbMMh.tBFEhMaSH7V/fVt0s3EWGO',
    'System', 'Admin', 7, 1, 'seed'
);

-- Demo supervisor
INSERT INTO Users (Id, Email, PasswordHash, FirstName, LastName, Role, Status, Department, MunicipalZoneId, CreatedBy)
VALUES (
    NEWID(),
    'supervisor@smartcity.gov',
    '$2a$12$KvuRShVFh.d6bIkXkiLiYerT/lbMMh.tBFEhMaSH7V/fVt0s3EWGO',
    'Jane', 'Supervisor', 5, 1, 'Roads Department', 'ZONE-CENTRAL', 'seed'
);

-- Demo citizen
INSERT INTO Users (Id, Email, PasswordHash, FirstName, LastName, Role, Status, CreatedBy)
VALUES (
    NEWID(),
    'citizen@example.com',
    '$2a$12$KvuRShVFh.d6bIkXkiLiYerT/lbMMh.tBFEhMaSH7V/fVt0s3EWGO',
    'John', 'Citizen', 1, 1, 'seed'
);

PRINT 'Seed data inserted.';
