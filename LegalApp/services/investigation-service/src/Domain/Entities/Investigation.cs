namespace NyayaOne.InvestigationService.Domain.Entities;

public enum InvestigationStatus { Active, OnHold, Completed, Archived }
public enum SubjectRisk         { Low, Medium, High, Critical }
public enum RelationshipType    { DirectorOf, EmployeeOf, FamilyMember, Associate, FinancialLink, CommunicatedWith }

public class Investigation
{
    public Guid                 Id          { get; private set; }
    public string               TenantId    { get; private set; } = string.Empty;
    public Guid                 CaseId      { get; private set; }
    public string               Title       { get; private set; } = string.Empty;
    public string               Objective   { get; private set; } = string.Empty;
    public InvestigationStatus  Status      { get; private set; }
    public string               LeadBy      { get; private set; } = string.Empty;
    public DateTime             StartDate   { get; private set; }
    public DateTime?            EndDate     { get; private set; }
    public string?              AiSummary   { get; private set; }
    public DateTime             CreatedAt   { get; private set; }
    public DateTime             UpdatedAt   { get; private set; }

    private readonly List<InvestigationSubject> _subjects    = new();
    private readonly List<EntityRelationship>   _relationships = new();
    private readonly List<IntelligenceNote>     _notes       = new();
    private readonly List<object>               _domainEvents= new();

    public IReadOnlyList<InvestigationSubject> Subjects      => _subjects.AsReadOnly();
    public IReadOnlyList<EntityRelationship>   Relationships => _relationships.AsReadOnly();
    public IReadOnlyList<IntelligenceNote>     Notes         => _notes.AsReadOnly();
    public IReadOnlyList<object>               DomainEvents  => _domainEvents.AsReadOnly();

    private Investigation() { }

    public static Investigation Create(
        Guid caseId, string tenantId, string title, string objective, string leadBy)
    {
        var inv = new Investigation
        {
            Id        = Guid.NewGuid(),
            TenantId  = tenantId,
            CaseId    = caseId,
            Title     = title,
            Objective = objective,
            Status    = InvestigationStatus.Active,
            LeadBy    = leadBy,
            StartDate = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };

        inv._domainEvents.Add(new InvestigationCreatedEvent(inv.Id, caseId, tenantId));
        return inv;
    }

    public InvestigationSubject AddSubject(
        string name, string type, SubjectRisk risk,
        string? identifierId, string addedBy)
    {
        var subject = new InvestigationSubject
        {
            Id             = Guid.NewGuid(),
            InvestigationId= Id,
            Name           = name,
            Type           = type,
            RiskLevel      = risk,
            IdentifierId   = identifierId,
            AddedBy        = addedBy,
            AddedAt        = DateTime.UtcNow,
        };
        _subjects.Add(subject);
        UpdatedAt = DateTime.UtcNow;
        return subject;
    }

    public void AddRelationship(
        Guid sourceId, Guid targetId,
        RelationshipType type, string description,
        double confidence = 1.0)
    {
        // Prevent duplicate edges
        if (_relationships.Any(r => r.SourceId == sourceId && r.TargetId == targetId && r.Type == type))
            return;

        _relationships.Add(new EntityRelationship
        {
            Id          = Guid.NewGuid(),
            SourceId    = sourceId,
            TargetId    = targetId,
            Type        = type,
            Description = description,
            Confidence  = confidence,
            CreatedAt   = DateTime.UtcNow,
        });
        UpdatedAt = DateTime.UtcNow;
        _domainEvents.Add(new RelationshipDiscoveredEvent(Id, TenantId, sourceId, targetId, type.ToString()));
    }

    public void AddNote(string content, string authorId, bool isKeyFinding = false)
    {
        _notes.Add(new IntelligenceNote
        {
            Id             = Guid.NewGuid(),
            InvestigationId= Id,
            Content        = content,
            AuthorId       = authorId,
            IsKeyFinding   = isKeyFinding,
            CreatedAt      = DateTime.UtcNow,
        });
        UpdatedAt = DateTime.UtcNow;
    }

    public void UpdateAiSummary(string summary)
    {
        AiSummary = summary;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Complete(string closedBy, string? summary = null)
    {
        Status  = InvestigationStatus.Completed;
        EndDate = DateTime.UtcNow;
        if (summary is not null) AiSummary = summary;
        UpdatedAt = DateTime.UtcNow;
        _domainEvents.Add(new InvestigationCompletedEvent(Id, CaseId, TenantId));
    }

    public void PutOnHold(string reason)
    {
        Status    = InvestigationStatus.OnHold;
        UpdatedAt = DateTime.UtcNow;
    }

    public void ClearEvents() => _domainEvents.Clear();
}

public class InvestigationSubject
{
    public Guid           Id              { get; init; }
    public Guid           InvestigationId { get; init; }
    public string         Name            { get; init; } = string.Empty;
    public string         Type            { get; init; } = string.Empty; // person, company, account, device
    public SubjectRisk    RiskLevel       { get; set; }
    public string?        IdentifierId    { get; init; } // PAN, CIN, IMEI, account number
    public string?        AiInsights      { get; set; }
    public double         RiskScore       { get; set; }
    public string         AddedBy         { get; init; } = string.Empty;
    public DateTime       AddedAt         { get; init; }
}

public class EntityRelationship
{
    public Guid             Id          { get; init; }
    public Guid             SourceId    { get; init; }
    public Guid             TargetId    { get; init; }
    public RelationshipType Type        { get; init; }
    public string           Description { get; init; } = string.Empty;
    public double           Confidence  { get; init; }
    public DateTime         CreatedAt   { get; init; }
}

public class IntelligenceNote
{
    public Guid     Id              { get; init; }
    public Guid     InvestigationId { get; init; }
    public string   Content         { get; init; } = string.Empty;
    public string   AuthorId        { get; init; } = string.Empty;
    public bool     IsKeyFinding    { get; init; }
    public DateTime CreatedAt       { get; init; }
}

// ─── Domain Events ────────────────────────────────────────────────────────────

public record InvestigationCreatedEvent(Guid InvestigationId, Guid CaseId, string TenantId);
public record InvestigationCompletedEvent(Guid InvestigationId, Guid CaseId, string TenantId);
public record RelationshipDiscoveredEvent(
    Guid InvestigationId, string TenantId,
    Guid SourceId, Guid TargetId, string RelationshipType);
