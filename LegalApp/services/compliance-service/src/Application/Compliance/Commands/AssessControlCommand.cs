using MediatR;
using NyayaOne.ComplianceService.Domain.Entities;

namespace NyayaOne.ComplianceService.Application.Compliance.Commands;

// ─── Initialize Framework ─────────────────────────────────────────────────────

public record InitializeFrameworkCommand(
    string        TenantId,
    FrameworkType Type
) : IRequest<InitializeFrameworkResult>;

public record InitializeFrameworkResult(Guid FrameworkId, string Name, int ControlCount);

public class InitializeFrameworkHandler
    : IRequestHandler<InitializeFrameworkCommand, InitializeFrameworkResult>
{
    private readonly IComplianceRepository _repo;
    private readonly IUnitOfWork           _uow;
    private readonly IControlLibrary       _library;

    public InitializeFrameworkHandler(
        IComplianceRepository repo, IUnitOfWork uow, IControlLibrary library)
    {
        _repo    = repo;
        _uow     = uow;
        _library = library;
    }

    public async Task<InitializeFrameworkResult> Handle(
        InitializeFrameworkCommand cmd, CancellationToken ct)
    {
        var (name, version) = cmd.Type switch
        {
            FrameworkType.DPDP  => ("Digital Personal Data Protection Act 2023", "1.0"),
            FrameworkType.SEBI  => ("SEBI Cybersecurity and Cyber Resilience Framework", "2024"),
            FrameworkType.RBI   => ("RBI Master Direction – Information Technology Framework", "2.0"),
            FrameworkType.AML   => ("Prevention of Money Laundering Act Compliance", "2023"),
            FrameworkType.ISO27001 => ("ISO/IEC 27001:2022 Information Security", "2022"),
            _ => (cmd.Type.ToString(), "1.0")
        };

        var framework = ComplianceFramework.Create(cmd.TenantId, cmd.Type, name, version);

        // Seed controls from the regulatory library
        var controls = _library.GetControls(cmd.Type);
        foreach (var (ctrlId, title, desc, cat, sev, req) in controls)
            framework.AddControl(ctrlId, title, desc, cat, sev, req);

        await _repo.AddAsync(framework, ct);
        await _uow.SaveChangesAsync(ct);

        return new InitializeFrameworkResult(framework.Id, name, framework.Controls.Count);
    }
}

// ─── Assess Control ───────────────────────────────────────────────────────────

public record AssessControlCommand(
    Guid          FrameworkId,
    string        TenantId,
    Guid          ControlId,
    ControlStatus Status,
    string        Evidence,
    string        AssessedBy,
    string?       Notes
) : IRequest<AssessControlResult>;

public record AssessControlResult(
    Guid          ControlId,
    ControlStatus Status,
    double        FrameworkScore,
    bool          ViolationCreated
);

public class AssessControlHandler : IRequestHandler<AssessControlCommand, AssessControlResult>
{
    private readonly IComplianceRepository _repo;
    private readonly IUnitOfWork           _uow;
    private readonly IEventBus             _bus;

    public AssessControlHandler(IComplianceRepository repo, IUnitOfWork uow, IEventBus bus)
    {
        _repo = repo;
        _uow  = uow;
        _bus  = bus;
    }

    public async Task<AssessControlResult> Handle(AssessControlCommand cmd, CancellationToken ct)
    {
        var framework = await _repo.GetByIdAsync(cmd.FrameworkId, cmd.TenantId, ct)
            ?? throw new FrameworkNotFoundException(cmd.FrameworkId);

        framework.AssessControl(cmd.ControlId, cmd.Status, cmd.Evidence, cmd.AssessedBy, cmd.Notes);

        await _uow.SaveChangesAsync(ct);

        var violationCreated = framework.DomainEvents.Any(e => e is ComplianceViolationEvent v && v.FrameworkId == cmd.FrameworkId);

        foreach (var evt in framework.DomainEvents)
            await _bus.PublishAsync("compliance-events", evt, ct);
        framework.ClearEvents();

        return new AssessControlResult(cmd.ControlId, cmd.Status, framework.Score, violationCreated);
    }
}

// ─── Run Automated Assessment ─────────────────────────────────────────────────

public record RunAutomatedAssessmentCommand(
    string        TenantId,
    Guid          FrameworkId,
    string        TriggeredBy
) : IRequest<AutomatedAssessmentResult>;

public record AutomatedAssessmentResult(
    int    ControlsAssessed,
    int    Passed,
    int    Failed,
    double Score,
    List<string> Findings
);

public class RunAutomatedAssessmentHandler
    : IRequestHandler<RunAutomatedAssessmentCommand, AutomatedAssessmentResult>
{
    private readonly IComplianceRepository   _repo;
    private readonly IUnitOfWork             _uow;
    private readonly IAutomatedCheckService  _checker;
    private readonly IEventBus               _bus;

    public RunAutomatedAssessmentHandler(
        IComplianceRepository repo, IUnitOfWork uow,
        IAutomatedCheckService checker, IEventBus bus)
    {
        _repo    = repo;
        _uow     = uow;
        _checker = checker;
        _bus     = bus;
    }

    public async Task<AutomatedAssessmentResult> Handle(
        RunAutomatedAssessmentCommand cmd, CancellationToken ct)
    {
        var framework = await _repo.GetByIdAsync(cmd.FrameworkId, cmd.TenantId, ct)
            ?? throw new FrameworkNotFoundException(cmd.FrameworkId);

        var findings   = new List<string>();
        int passed = 0, failed = 0;

        foreach (var control in framework.Controls)
        {
            var (status, evidence, finding) =
                await _checker.CheckAsync(control.ControlId, cmd.TenantId, ct);

            framework.AssessControl(control.Id, status, evidence, "Automated System");

            if (status == ControlStatus.Compliant)       passed++;
            else if (status == ControlStatus.NonCompliant) { failed++; findings.Add(finding); }
        }

        await _uow.SaveChangesAsync(ct);

        foreach (var evt in framework.DomainEvents)
            await _bus.PublishAsync("compliance-events", evt, ct);
        framework.ClearEvents();

        return new AutomatedAssessmentResult(
            framework.Controls.Count, passed, failed, framework.Score, findings);
    }
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

public interface IComplianceRepository
{
    Task<ComplianceFramework?> GetByIdAsync(Guid id, string tenantId, CancellationToken ct);
    Task<IEnumerable<ComplianceFramework>> GetAllForTenantAsync(string tenantId, CancellationToken ct);
    Task AddAsync(ComplianceFramework framework, CancellationToken ct);
}

public interface IControlLibrary
{
    IEnumerable<(string id, string title, string desc, string category, Severity severity, string requirement)>
        GetControls(FrameworkType type);
}

public interface IAutomatedCheckService
{
    Task<(ControlStatus status, string evidence, string finding)>
        CheckAsync(string controlId, string tenantId, CancellationToken ct);
}

public interface IUnitOfWork  { Task SaveChangesAsync(CancellationToken ct); }
public interface IEventBus    { Task PublishAsync(string topic, object message, CancellationToken ct); }

public class FrameworkNotFoundException(Guid id) : Exception($"Compliance framework {id} not found.");
