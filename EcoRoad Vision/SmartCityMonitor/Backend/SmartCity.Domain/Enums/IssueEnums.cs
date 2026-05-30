namespace SmartCity.Domain.Enums;

public enum IssueType
{
    Pothole = 1,
    RoadCrack = 2,
    BrokenRoad = 3,
    GarbagePile = 4,
    IllegalDumping = 5,
    FallenTree = 6,
    Waterlogging = 7,
    OpenManhole = 8,
    BrokenStreetlight = 9,
    TrafficSignDamage = 10,
    FloodedRoad = 11,
    ConstructionDebris = 12,
    DeadAnimal = 13,
    TreeCounting = 14,
    Other = 99
}

public enum IssueSeverity
{
    Low = 1,
    Medium = 2,
    High = 3,
    Critical = 4
}

public enum IssueStatus
{
    Detected = 1,
    Reported = 2,
    Verified = 3,
    Assigned = 4,
    InProgress = 5,
    Resolved = 6,
    Closed = 7,
    Duplicate = 8,
    Rejected = 9
}

public enum GarbageType
{
    Organic = 1,
    Plastic = 2,
    Construction = 3,
    Medical = 4,
    Electronic = 5,
    Mixed = 6,
    BulkWaste = 7
}

public enum TreeStatus
{
    Healthy = 1,
    Fallen = 2,
    Diseased = 3,
    Hazardous = 4,
    Cut = 5,
    Sapling = 6
}

public enum TreeHealthScore
{
    Excellent = 5,
    Good = 4,
    Fair = 3,
    Poor = 2,
    Critical = 1
}

public enum UserRole
{
    Citizen = 1,
    Volunteer = 2,
    FieldWorker = 3,
    MunicipalOfficer = 4,
    Supervisor = 5,
    Admin = 6,
    SuperAdmin = 7
}

public enum UserStatus
{
    Active = 1,
    Inactive = 2,
    Suspended = 3,
    PendingVerification = 4
}

public enum NotificationType
{
    IssueDetected = 1,
    IssueAssigned = 2,
    IssueResolved = 3,
    EscalationAlert = 4,
    SlaBreached = 5,
    DangerAlert = 6,
    ContributionReward = 7
}
