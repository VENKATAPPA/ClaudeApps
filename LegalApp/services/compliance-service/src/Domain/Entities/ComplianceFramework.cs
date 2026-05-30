namespace NyayaOne.ComplianceService.Domain.Entities;

public enum FrameworkType { DPDP, SEBI, RBI, AML, ISO27001, GDPR, CyberSecurity }
public enum ControlStatus  { NotAssessed, Compliant, NonCompliant, PartiallyCompliant, NotApplicable }
public enum Severity       { Critical, High, Medium, Low, Informational }

public class ComplianceFramework
{
    public Guid          Id          { get; private set; }
    public string        TenantId    { get; private set; } = string.Empty;
    public FrameworkType Type        { get; private set; }
    public string        Name        { get; private set; } = string.Empty;
    public string        Version     { get; private set; } = string.Empty;
    public double        Score       { get; private set; }
    public bool          IsActive    { get; private set; }
    public DateTime      LastAssessed{ get; private set; }
    public DateTime      CreatedAt   { get; private set; }
    public DateTime      UpdatedAt   { get; private set; }

    private readonly List<ComplianceControl>  _controls  = new();
    private readonly List<ComplianceViolation>_violations= new();
    private readonly List<object>             _events    = new();

    public IReadOnlyList<ComplianceControl>   Controls   => _controls.AsReadOnly();
    public IReadOnlyList<ComplianceViolation> Violations => _violations.AsReadOnly();
    public IReadOnlyList<object>              DomainEvents => _events.AsReadOnly();

    private ComplianceFramework() { }

    public static ComplianceFramework Create(
        string tenantId, FrameworkType type, string name, string version)
    {
        var framework = new ComplianceFramework
        {
            Id           = Guid.NewGuid(),
            TenantId     = tenantId,
            Type         = type,
            Name         = name,
            Version      = version,
            Score        = 0,
            IsActive     = true,
            LastAssessed = DateTime.UtcNow,
            CreatedAt    = DateTime.UtcNow,
            UpdatedAt    = DateTime.UtcNow,
        };
        return framework;
    }

    public ComplianceControl AddControl(
        string controlId, string title, string description,
        string category, Severity severity, string requirement)
    {
        var control = new ComplianceControl
        {
            Id            = Guid.NewGuid(),
            FrameworkId   = Id,
            ControlId     = controlId,
            Title         = title,
            Description   = description,
            Category      = category,
            Severity      = severity,
            Requirement   = requirement,
            Status        = ControlStatus.NotAssessed,
            CreatedAt     = DateTime.UtcNow,
            UpdatedAt     = DateTime.UtcNow,
        };
        _controls.Add(control);
        return control;
    }

    public void AssessControl(Guid controlId, ControlStatus status,
        string evidence, string assessedBy, string? notes = null)
    {
        var control = _controls.FirstOrDefault(c => c.Id == controlId)
            ?? throw new ControlNotFoundException(controlId);

        control.UpdateStatus(status, evidence, assessedBy, notes);
        RecalculateScore();
        UpdatedAt    = DateTime.UtcNow;
        LastAssessed = DateTime.UtcNow;

        if (status == ControlStatus.NonCompliant)
        {
            var violation = RecordViolation(control, assessedBy);
            _events.Add(new ComplianceViolationEvent(Id, TenantId, violation.Id,
                control.Severity, control.Title));
        }
    }

    public ComplianceViolation RecordViolation(ComplianceControl control, string detectedBy)
    {
        var violation = new ComplianceViolation
        {
            Id          = Guid.NewGuid(),
            FrameworkId = Id,
            ControlId   = control.Id,
            Title       = $"Non-compliance: {control.Title}",
            Description = control.Description,
            Severity    = control.Severity,
            Status      = ViolationStatus.Open,
            DetectedBy  = detectedBy,
            DetectedAt  = DateTime.UtcNow,
            DueDate     = control.Severity == Severity.Critical
                ? DateTime.UtcNow.AddDays(7)
                : DateTime.UtcNow.AddDays(30),
        };
        _violations.Add(violation);
        return violation;
    }

    public void ResolveViolation(Guid violationId, string resolvedBy, string remediationNotes)
    {
        var violation = _violations.FirstOrDefault(v => v.Id == violationId)
            ?? throw new InvalidOperationException($"Violation {violationId} not found");

        violation.Resolve(resolvedBy, remediationNotes);
        UpdatedAt = DateTime.UtcNow;
        _events.Add(new ViolationResolvedEvent(Id, TenantId, violationId));
    }

    private void RecalculateScore()
    {
        var assessed = _controls.Where(c => c.Status != ControlStatus.NotAssessed).ToList();
        if (!assessed.Any()) { Score = 0; return; }

        // Weight by severity
        var weights = new Dictionary<Severity, double>
        {
            [Severity.Critical]     = 5,
            [Severity.High]         = 3,
            [Severity.Medium]       = 2,
            [Severity.Low]          = 1,
            [Severity.Informational]= 0.5,
        };

        double totalWeight  = assessed.Sum(c => weights[c.Severity]);
        double passedWeight = assessed
            .Where(c => c.Status == ControlStatus.Compliant ||
                        c.Status == ControlStatus.NotApplicable)
            .Sum(c => weights[c.Severity]);

        Score     = totalWeight > 0 ? (passedWeight / totalWeight) * 100 : 0;
        UpdatedAt = DateTime.UtcNow;
    }

    public void ClearEvents() => _events.Clear();
}

public class ComplianceControl
{
    public Guid          Id          { get; init; }
    public Guid          FrameworkId { get; init; }
    public string        ControlId   { get; init; } = string.Empty;  // e.g. "DPDP-7.1"
    public string        Title       { get; init; } = string.Empty;
    public string        Description { get; init; } = string.Empty;
    public string        Category    { get; init; } = string.Empty;
    public Severity      Severity    { get; init; }
    public string        Requirement { get; init; } = string.Empty;
    public ControlStatus Status      { get; set; }
    public string?       Evidence    { get; private set; }
    public string?       AssessedBy  { get; private set; }
    public string?       Notes       { get; private set; }
    public DateTime?     AssessedAt  { get; private set; }
    public DateTime      CreatedAt   { get; init; }
    public DateTime      UpdatedAt   { get; set; }

    public void UpdateStatus(ControlStatus status, string evidence, string assessedBy, string? notes)
    {
        Status     = status;
        Evidence   = evidence;
        AssessedBy = assessedBy;
        Notes      = notes;
        AssessedAt = DateTime.UtcNow;
        UpdatedAt  = DateTime.UtcNow;
    }
}

public class ComplianceViolation
{
    public Guid             Id          { get; init; }
    public Guid             FrameworkId { get; init; }
    public Guid             ControlId   { get; init; }
    public string           Title       { get; init; } = string.Empty;
    public string           Description { get; init; } = string.Empty;
    public Severity         Severity    { get; init; }
    public ViolationStatus  Status      { get; private set; }
    public string           DetectedBy  { get; init; } = string.Empty;
    public DateTime         DetectedAt  { get; init; }
    public DateTime?        DueDate     { get; init; }
    public string?          ResolvedBy  { get; private set; }
    public DateTime?        ResolvedAt  { get; private set; }
    public string?          RemediationNotes { get; private set; }

    public void Resolve(string resolvedBy, string notes)
    {
        Status           = ViolationStatus.Resolved;
        ResolvedBy       = resolvedBy;
        ResolvedAt       = DateTime.UtcNow;
        RemediationNotes = notes;
    }
}

public enum ViolationStatus { Open, InProgress, Resolved, Accepted }

// ─── Domain Events ────────────────────────────────────────────────────────────

public record ComplianceViolationEvent(
    Guid FrameworkId, string TenantId,
    Guid ViolationId, Severity Severity, string ControlTitle);

public record ViolationResolvedEvent(Guid FrameworkId, string TenantId, Guid ViolationId);

public class ControlNotFoundException(Guid id) : Exception($"Control {id} not found.");
