using MediatR;
using NyayaOne.CaseService.Domain.Entities;

namespace NyayaOne.CaseService.Application.Cases.Commands;

public record CreateCaseCommand(
    string TenantId,
    string Title,
    string Description,
    CaseType CaseType,
    CasePriority Priority,
    string? Court,
    DateTime FilingDate,
    List<string> Tags,
    List<string> Jurisdictions,
    string CreatedBy
) : IRequest<CreateCaseResult>;

public record CreateCaseResult(
    string CaseId,
    string CaseNumber,
    bool Success,
    string? Error = null
);

public class CreateCaseCommandHandler : IRequestHandler<CreateCaseCommand, CreateCaseResult>
{
    private readonly ICaseRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IEventBus _eventBus;
    private readonly IAuditLogger _auditLogger;

    public CreateCaseCommandHandler(
        ICaseRepository repository,
        IUnitOfWork unitOfWork,
        IEventBus eventBus,
        IAuditLogger auditLogger)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _eventBus = eventBus;
        _auditLogger = auditLogger;
    }

    public async Task<CreateCaseResult> Handle(CreateCaseCommand request, CancellationToken ct)
    {
        var legalCase = Case.Create(
            request.TenantId,
            request.Title,
            request.Description,
            request.CaseType,
            request.Priority,
            request.Court,
            request.FilingDate,
            request.CreatedBy
        );

        foreach (var tag in request.Tags)
            legalCase.AddTag(tag);

        await _repository.AddAsync(legalCase, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        // Publish domain events
        foreach (var domainEvent in legalCase.DomainEvents)
            await _eventBus.PublishAsync(domainEvent, ct);

        legalCase.ClearDomainEvents();

        await _auditLogger.LogAsync(new AuditLog
        {
            TenantId = request.TenantId,
            UserId = request.CreatedBy,
            Action = "CREATE_CASE",
            ResourceType = "Case",
            ResourceId = legalCase.Id,
            Details = $"Created case: {legalCase.CaseNumber} — {legalCase.Title}",
        });

        return new CreateCaseResult(legalCase.Id, legalCase.CaseNumber, true);
    }
}

// ─── Supporting Interfaces ────────────────────────────────────────────────────

public interface ICaseRepository
{
    Task<Case?> GetByIdAsync(string id, CancellationToken ct = default);
    Task<Case?> GetByCaseNumberAsync(string caseNumber, string tenantId, CancellationToken ct = default);
    Task<(IEnumerable<Case> Cases, int Total)> GetPagedAsync(CaseFilter filter, CancellationToken ct = default);
    Task AddAsync(Case legalCase, CancellationToken ct = default);
    Task UpdateAsync(Case legalCase, CancellationToken ct = default);
    Task<bool> ExistsAsync(string id, string tenantId, CancellationToken ct = default);
}

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

public interface IEventBus
{
    Task PublishAsync<T>(T message, CancellationToken ct = default) where T : class;
}

public interface IAuditLogger
{
    Task LogAsync(AuditLog log);
}

public record AuditLog
{
    public string Id { get; init; } = Guid.NewGuid().ToString();
    public required string TenantId { get; init; }
    public required string UserId { get; init; }
    public required string Action { get; init; }
    public required string ResourceType { get; init; }
    public required string ResourceId { get; init; }
    public required string Details { get; init; }
    public string IpAddress { get; init; } = string.Empty;
    public DateTime Timestamp { get; init; } = DateTime.UtcNow;
}

public record CaseFilter
{
    public string TenantId { get; init; } = string.Empty;
    public string? Search { get; init; }
    public List<CaseStatus>? Statuses { get; init; }
    public List<CasePriority>? Priorities { get; init; }
    public List<CaseType>? CaseTypes { get; init; }
    public string? AssignedTo { get; init; }
    public DateTime? DateFrom { get; init; }
    public DateTime? DateTo { get; init; }
    public int Page { get; init; } = 1;
    public int PageSize { get; init; } = 20;
    public string SortBy { get; init; } = "CreatedAt";
    public bool SortDescending { get; init; } = true;
}
