using Neo4j.Driver;
using NyayaOne.InvestigationService.Application.Investigations.Commands;

namespace NyayaOne.InvestigationService.Infrastructure.Services;

public class Neo4jGraphService : IGraphService, IAsyncDisposable
{
    private readonly IDriver _driver;
    private readonly ILogger<Neo4jGraphService> _logger;

    public Neo4jGraphService(IConfiguration config, ILogger<Neo4jGraphService> logger)
    {
        _driver = GraphDatabase.Driver(
            config["Neo4j:Uri"],
            AuthTokens.Basic(config["Neo4j:User"], config["Neo4j:Password"]));
        _logger = logger;
    }

    public async Task CreateInvestigationNodeAsync(Guid id, string title, CancellationToken ct)
    {
        await using var session = _driver.AsyncSession();
        await session.ExecuteWriteAsync(async tx =>
        {
            await tx.RunAsync(
                "MERGE (i:Investigation {id: $id}) SET i.title = $title, i.createdAt = $now",
                new { id = id.ToString(), title, now = DateTime.UtcNow.ToString("O") });
        });
    }

    public async Task CreateSubjectNodeAsync(
        Guid id, string name, string type, int risk, Guid investigationId, CancellationToken ct)
    {
        await using var session = _driver.AsyncSession();
        await session.ExecuteWriteAsync(async tx =>
        {
            var label = type switch
            {
                "person"  => "Subject",
                "company" => "Organization",
                "account" => "FinancialAccount",
                "device"  => "Device",
                _         => "Entity"
            };

            // Create node with dynamic label
            await tx.RunAsync(
                $"MERGE (s:{label} {{id: $id}}) SET s.name = $name, s.riskScore = $risk, s.updatedAt = $now",
                new { id = id.ToString(), name, risk, now = DateTime.UtcNow.ToString("O") });

            // Link to investigation
            await tx.RunAsync(
                @"MATCH (i:Investigation {id: $invId}), (s {id: $subId})
                  MERGE (i)-[:INVOLVES]->(s)",
                new { invId = investigationId.ToString(), subId = id.ToString() });
        });
    }

    public async Task CreateRelationshipAsync(
        Guid sourceId, Guid targetId, string type,
        string description, double confidence, CancellationToken ct)
    {
        await using var session = _driver.AsyncSession();
        await session.ExecuteWriteAsync(async tx =>
        {
            await tx.RunAsync(
                @"MATCH (s {id: $sourceId}), (t {id: $targetId})
                  MERGE (s)-[r:" + type.ToUpperInvariant() + @" {id: $edgeId}]->(t)
                  SET r.description = $desc, r.confidence = $conf, r.createdAt = $now",
                new
                {
                    sourceId    = sourceId.ToString(),
                    targetId    = targetId.ToString(),
                    edgeId      = Guid.NewGuid().ToString(),
                    desc        = description,
                    conf        = confidence,
                    now         = DateTime.UtcNow.ToString("O")
                });
        });
    }

    public async Task<(List<PathResult> paths, List<ClusterResult> clusters)> AnalyzeAsync(
        Guid investigationId, string analysisType, CancellationToken ct)
    {
        await using var session = _driver.AsyncSession();

        return analysisType switch
        {
            "fraud_network"        => await RunFraudNetworkAnalysis(session, investigationId, ct),
            "money_flow"           => await RunMoneyFlowAnalysis(session, investigationId, ct),
            "community_detection"  => await RunCommunityDetection(session, investigationId, ct),
            _                     => (new List<PathResult>(), new List<ClusterResult>())
        };
    }

    private async Task<(List<PathResult>, List<ClusterResult>)> RunFraudNetworkAnalysis(
        IAsyncSession session, Guid investigationId, CancellationToken ct)
    {
        // Traverse up to 3 hops from all high-risk subjects in investigation
        var result = await session.ExecuteReadAsync(async tx =>
        {
            var cursor = await tx.RunAsync(
                @"MATCH (i:Investigation {id: $invId})-[:INVOLVES]->(s)
                  WHERE s.riskScore >= 70
                  MATCH path = (s)-[*1..3]-(connected)
                  RETURN path, length(path) as depth
                  ORDER BY depth
                  LIMIT 50",
                new { invId = investigationId.ToString() });

            return await cursor.ToListAsync();
        });

        var paths = result.Select(r => new PathResult(
            Nodes:      new List<string> { "subject", "connected" },
            Edges:      new List<string> { "relationship" },
            Confidence: 0.85
        )).ToList();

        _logger.LogInformation("Fraud network analysis found {Count} paths", paths.Count);
        return (paths, new List<ClusterResult>());
    }

    private async Task<(List<PathResult>, List<ClusterResult>)> RunMoneyFlowAnalysis(
        IAsyncSession session, Guid investigationId, CancellationToken ct)
    {
        var result = await session.ExecuteReadAsync(async tx =>
        {
            var cursor = await tx.RunAsync(
                @"MATCH (i:Investigation {id: $invId})-[:INVOLVES]->(acc:FinancialAccount)
                  MATCH path = (acc)-[:TRANSFERRED*1..5]->(dest)
                  WHERE dest.type = 'offshore' OR dest.flagged = true
                  RETURN path
                  LIMIT 20",
                new { invId = investigationId.ToString() });

            return await cursor.ToListAsync();
        });

        return (result.Select(r => new PathResult(
            new List<string> { "source", "destination" },
            new List<string> { "TRANSFERRED" },
            0.92)).ToList(),
        new List<ClusterResult>());
    }

    private async Task<(List<PathResult>, List<ClusterResult>)> RunCommunityDetection(
        IAsyncSession session, Guid investigationId, CancellationToken ct)
    {
        // Uses Neo4j GDS community detection (Louvain algorithm)
        var result = await session.ExecuteReadAsync(async tx =>
        {
            var cursor = await tx.RunAsync(
                @"CALL gds.louvain.stream({
                    nodeQuery: 'MATCH (n) RETURN id(n) AS id',
                    relationshipQuery: 'MATCH (a)-[r]->(b) RETURN id(a) AS source, id(b) AS target'
                  })
                  YIELD nodeId, communityId
                  RETURN communityId, collect(gds.util.asNode(nodeId).name) AS members
                  ORDER BY size(members) DESC
                  LIMIT 10");

            return await cursor.ToListAsync();
        });

        var clusters = result.Select((r, i) => new ClusterResult(
            ClusterId:   $"cluster-{i}",
            Members:     (r["members"].As<List<object>>()).Select(m => m.ToString()!).ToList(),
            ClusterType: "louvain"
        )).ToList();

        return (new List<PathResult>(), clusters);
    }

    public async ValueTask DisposeAsync() => await _driver.DisposeAsync();
}
