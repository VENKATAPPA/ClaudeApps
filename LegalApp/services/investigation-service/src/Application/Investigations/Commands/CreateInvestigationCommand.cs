using MediatR;
using NyayaOne.InvestigationService.Domain.Entities;

namespace NyayaOne.InvestigationService.Application.Investigations.Commands;

// ─── Create Investigation ──────────────────────────────────────────────────────

public record CreateInvestigationCommand(
    Guid   CaseId,
    string TenantId,
    string Title,
    string Objective,
    string LeadBy
) : IRequest<CreateInvestigationResult>;

public record CreateInvestigationResult(Guid InvestigationId, string Status);

public class CreateInvestigationHandler
    : IRequestHandler<CreateInvestigationCommand, CreateInvestigationResult>
{
    private readonly IInvestigationRepository _repo;
    private readonly IUnitOfWork              _uow;
    private readonly IEventBus                _bus;
    private readonly IGraphService            _graph;

    public CreateInvestigationHandler(
        IInvestigationRepository repo, IUnitOfWork uow,
        IEventBus bus, IGraphService graph)
    {
        _repo  = repo;
        _uow   = uow;
        _bus   = bus;
        _graph = graph;
    }

    public async Task<CreateInvestigationResult> Handle(
        CreateInvestigationCommand cmd, CancellationToken ct)
    {
        var investigation = Investigation.Create(
            cmd.CaseId, cmd.TenantId, cmd.Title, cmd.Objective, cmd.LeadBy);

        await _repo.AddAsync(investigation, ct);

        // Create investigation node in Neo4j
        await _graph.CreateInvestigationNodeAsync(investigation.Id, investigation.Title, ct);

        await _uow.SaveChangesAsync(ct);

        foreach (var evt in investigation.DomainEvents)
            await _bus.PublishAsync("case-events", evt, ct);
        investigation.ClearEvents();

        return new CreateInvestigationResult(investigation.Id, investigation.Status.ToString());
    }
}

// ─── Add Subject ──────────────────────────────────────────────────────────────

public record AddSubjectCommand(
    Guid          InvestigationId,
    string        TenantId,
    string        Name,
    string        Type,
    SubjectRisk   Risk,
    string?       IdentifierId,
    string        AddedBy
) : IRequest<AddSubjectResult>;

public record AddSubjectResult(Guid SubjectId, string Name, string Type);

public class AddSubjectHandler : IRequestHandler<AddSubjectCommand, AddSubjectResult>
{
    private readonly IInvestigationRepository _repo;
    private readonly IUnitOfWork              _uow;
    private readonly IGraphService            _graph;
    private readonly IAiAnalysisService       _ai;

    public AddSubjectHandler(
        IInvestigationRepository repo, IUnitOfWork uow,
        IGraphService graph, IAiAnalysisService ai)
    {
        _repo  = repo;
        _uow   = uow;
        _graph = graph;
        _ai    = ai;
    }

    public async Task<AddSubjectResult> Handle(AddSubjectCommand cmd, CancellationToken ct)
    {
        var investigation = await _repo.GetByIdAsync(cmd.InvestigationId, cmd.TenantId, ct)
            ?? throw new InvestigationNotFoundException(cmd.InvestigationId);

        var subject = investigation.AddSubject(
            cmd.Name, cmd.Type, cmd.Risk, cmd.IdentifierId, cmd.AddedBy);

        // Create subject node in Neo4j graph
        await _graph.CreateSubjectNodeAsync(subject.Id, subject.Name, subject.Type,
            (int)subject.RiskLevel, investigation.Id, ct);

        // Trigger async AI risk scoring
        _ = _ai.ScoreSubjectRiskAsync(subject.Id, cmd.TenantId, ct);

        await _uow.SaveChangesAsync(ct);
        return new AddSubjectResult(subject.Id, subject.Name, subject.Type);
    }
}

// ─── Link Entities ────────────────────────────────────────────────────────────

public record LinkEntitiesCommand(
    Guid             InvestigationId,
    string           TenantId,
    Guid             SourceId,
    Guid             TargetId,
    RelationshipType RelationshipType,
    string           Description,
    double           Confidence
) : IRequest<Unit>;

public class LinkEntitiesHandler : IRequestHandler<LinkEntitiesCommand, Unit>
{
    private readonly IInvestigationRepository _repo;
    private readonly IUnitOfWork              _uow;
    private readonly IGraphService            _graph;
    private readonly IEventBus                _bus;

    public LinkEntitiesHandler(
        IInvestigationRepository repo, IUnitOfWork uow,
        IGraphService graph, IEventBus bus)
    {
        _repo  = repo;
        _uow   = uow;
        _graph = graph;
        _bus   = bus;
    }

    public async Task<Unit> Handle(LinkEntitiesCommand cmd, CancellationToken ct)
    {
        var investigation = await _repo.GetByIdAsync(cmd.InvestigationId, cmd.TenantId, ct)
            ?? throw new InvestigationNotFoundException(cmd.InvestigationId);

        investigation.AddRelationship(
            cmd.SourceId, cmd.TargetId,
            cmd.RelationshipType, cmd.Description, cmd.Confidence);

        // Write edge to Neo4j
        await _graph.CreateRelationshipAsync(
            cmd.SourceId, cmd.TargetId,
            cmd.RelationshipType.ToString(), cmd.Description, cmd.Confidence, ct);

        await _uow.SaveChangesAsync(ct);

        foreach (var evt in investigation.DomainEvents)
            await _bus.PublishAsync("case-events", evt, ct);
        investigation.ClearEvents();

        return Unit.Value;
    }
}

// ─── AI Graph Analysis Query ──────────────────────────────────────────────────

public record AnalyzeGraphQuery(
    Guid   InvestigationId,
    string TenantId,
    string AnalysisType  // "fraud_network", "money_flow", "community_detection"
) : IRequest<GraphAnalysisResult>;

public record GraphAnalysisResult(
    string AnalysisType,
    List<PathResult>  Paths,
    List<ClusterResult> Clusters,
    string AiNarrative,
    double RiskScore
);

public record PathResult(List<string> Nodes, List<string> Edges, double Confidence);
public record ClusterResult(string ClusterId, List<string> Members, string ClusterType);

public class AnalyzeGraphHandler : IRequestHandler<AnalyzeGraphQuery, GraphAnalysisResult>
{
    private readonly IGraphService      _graph;
    private readonly IAiAnalysisService _ai;

    public AnalyzeGraphHandler(IGraphService graph, IAiAnalysisService ai)
    {
        _graph = graph;
        _ai    = ai;
    }

    public async Task<GraphAnalysisResult> Handle(AnalyzeGraphQuery q, CancellationToken ct)
    {
        var (paths, clusters) = await _graph.AnalyzeAsync(q.InvestigationId, q.AnalysisType, ct);
        var narrative = await _ai.GenerateGraphNarrativeAsync(q.InvestigationId, paths, clusters, ct);
        var riskScore = paths.Count > 0 ? paths.Max(p => p.Confidence) : 0;

        return new GraphAnalysisResult(q.AnalysisType, paths, clusters, narrative, riskScore);
    }
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

public interface IInvestigationRepository
{
    Task<Investigation?> GetByIdAsync(Guid id, string tenantId, CancellationToken ct);
    Task<IEnumerable<Investigation>> GetByCaseAsync(Guid caseId, string tenantId, CancellationToken ct);
    Task AddAsync(Investigation investigation, CancellationToken ct);
}

public interface IGraphService
{
    Task CreateInvestigationNodeAsync(Guid id, string title, CancellationToken ct);
    Task CreateSubjectNodeAsync(Guid id, string name, string type, int risk, Guid investigationId, CancellationToken ct);
    Task CreateRelationshipAsync(Guid sourceId, Guid targetId, string type, string description, double confidence, CancellationToken ct);
    Task<(List<PathResult> paths, List<ClusterResult> clusters)> AnalyzeAsync(Guid investigationId, string analysisType, CancellationToken ct);
}

public interface IAiAnalysisService
{
    Task ScoreSubjectRiskAsync(Guid subjectId, string tenantId, CancellationToken ct);
    Task<string> GenerateGraphNarrativeAsync(Guid investigationId, List<PathResult> paths, List<ClusterResult> clusters, CancellationToken ct);
}

public interface IUnitOfWork  { Task SaveChangesAsync(CancellationToken ct); }
public interface IEventBus    { Task PublishAsync(string topic, object message, CancellationToken ct); }

public class InvestigationNotFoundException(Guid id)
    : Exception($"Investigation {id} not found.");
