-- SmartCity DB: GPS Locations Table (shared for all entities)
-- Version: 002

CREATE TABLE GPSLocations (
    Id              UNIQUEIDENTIFIER    NOT NULL DEFAULT NEWSEQUENTIALID(),
    EntityId        UNIQUEIDENTIFIER    NOT NULL,
    EntityType      NVARCHAR(100)       NOT NULL,  -- 'RoadIssue', 'GarbageReport', 'TreeDetection'
    Latitude        FLOAT               NOT NULL,
    Longitude       FLOAT               NOT NULL,
    Altitude        FLOAT               NULL,
    AccuracyMeters  FLOAT               NULL,
    GeoPoint        AS geography::Point(Latitude, Longitude, 4326) PERSISTED,
    CreatedAt       DATETIME2           NOT NULL DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_GPSLocations PRIMARY KEY (Id)
);

CREATE INDEX IX_GPS_EntityId     ON GPSLocations (EntityId, EntityType);
CREATE SPATIAL INDEX SIX_GPS_GeoPoint ON GPSLocations (GeoPoint)
    USING GEOGRAPHY_GRID
    WITH (GRIDS = (LEVEL_1 = MEDIUM, LEVEL_2 = MEDIUM, LEVEL_3 = MEDIUM, LEVEL_4 = MEDIUM));

PRINT 'Table GPSLocations created.';
