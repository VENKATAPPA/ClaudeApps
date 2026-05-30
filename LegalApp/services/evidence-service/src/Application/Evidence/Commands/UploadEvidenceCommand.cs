using MediatR;
using NyayaOne.EvidenceService.Domain.Entities;

namespace NyayaOne.EvidenceService.Application.Evidence.Commands;

// ─── Upload Command ───────────────────────────────────────────────────────────

public record UploadEvidenceCommand(
    Guid         CaseId,
    string       TenantId,
    string       Title,
    string       Description,
    EvidenceType Type,
    string       FileName,
    Stream       FileStream,
    string       ContentType,
    string       CollectedBy,
    string       CollectedFrom
) : IRequest<UploadEvidenceResult>;

public record UploadEvidenceResult(
    Guid   EvidenceId,
    string HashSHA256,
    string BlobUrl,
    string Status
);

public class UploadEvidenceCommandHandler : IRequestHandler<UploadEvidenceCommand, UploadEvidenceResult>
{
    private readonly IEvidenceRepository _repo;
    private readonly IUnitOfWork         _uow;
    private readonly IBlobStorageService _blob;
    private readonly IHashingService     _hasher;
    private readonly IEventBus           _bus;
    private readonly ILogger<UploadEvidenceCommandHandler> _logger;

    public UploadEvidenceCommandHandler(
        IEvidenceRepository repo, IUnitOfWork uow,
        IBlobStorageService blob, IHashingService hasher,
        IEventBus bus, ILogger<UploadEvidenceCommandHandler> logger)
    {
        _repo   = repo;
        _uow    = uow;
        _blob   = blob;
        _hasher = hasher;
        _bus    = bus;
        _logger = logger;
    }

    public async Task<UploadEvidenceResult> Handle(
        UploadEvidenceCommand cmd, CancellationToken ct)
    {
        // 1. Read stream into memory-efficient buffer for hashing
        using var ms = new MemoryStream();
        await cmd.FileStream.CopyToAsync(ms, ct);
        ms.Position = 0;

        // 2. Compute all hashes before upload (stream can only be read once)
        var (sha256, md5, sha512) = await _hasher.ComputeAllAsync(ms, ct);
        ms.Position = 0;

        // 3. Check for duplicate hash within tenant
        if (await _repo.HashExistsAsync(sha256, cmd.TenantId, ct))
        {
            _logger.LogWarning("Duplicate evidence hash {Hash} for tenant {Tenant}", sha256, cmd.TenantId);
            throw new DuplicateEvidenceException(sha256);
        }

        // 4. Upload to blob storage — path: {tenantId}/{caseId}/{evidenceId}/{fileName}
        var evidenceId = Guid.NewGuid();
        var blobPath   = $"{cmd.TenantId}/{cmd.CaseId}/{evidenceId}/{cmd.FileName}";
        var blobUrl    = await _blob.UploadAsync(blobPath, ms, cmd.ContentType, ct);

        // 5. Create domain entity
        var evidence = Domain.Entities.Evidence.Create(
            cmd.CaseId, cmd.TenantId, cmd.Title, cmd.Description,
            cmd.Type, cmd.FileName, blobUrl,
            ms.Length, cmd.ContentType,
            sha256, md5, sha512,
            cmd.CollectedBy, cmd.CollectedFrom);

        await _repo.AddAsync(evidence, ct);
        await _uow.SaveChangesAsync(ct);

        // 6. Publish for async AI analysis
        await _bus.PublishAsync("evidence-analysis", new
        {
            EvidenceId  = evidence.Id,
            CaseId      = evidence.CaseId,
            TenantId    = evidence.TenantId,
            BlobUrl     = evidence.BlobUrl,
            ContentType = evidence.ContentType,
            Type        = evidence.Type.ToString(),
        }, ct);

        foreach (var evt in evidence.DomainEvents)
            await _bus.PublishAsync("case-events", evt, ct);
        evidence.ClearEvents();

        _logger.LogInformation(
            "Evidence {Id} uploaded for case {CaseId}. SHA-256: {Hash}",
            evidence.Id, cmd.CaseId, sha256);

        return new UploadEvidenceResult(evidence.Id, sha256, blobUrl, evidence.Status.ToString());
    }
}

// ─── Verify Integrity Command ─────────────────────────────────────────────────

public record VerifyEvidenceIntegrityCommand(
    Guid   EvidenceId,
    string TenantId,
    string RequestedBy
) : IRequest<VerifyIntegrityResult>;

public record VerifyIntegrityResult(
    bool   IsIntact,
    string StoredHash,
    string CurrentHash,
    string Message
);

public class VerifyEvidenceIntegrityHandler
    : IRequestHandler<VerifyEvidenceIntegrityCommand, VerifyIntegrityResult>
{
    private readonly IEvidenceRepository _repo;
    private readonly IBlobStorageService _blob;
    private readonly IHashingService     _hasher;
    private readonly IEventBus           _bus;

    public VerifyEvidenceIntegrityHandler(
        IEvidenceRepository repo, IBlobStorageService blob,
        IHashingService hasher, IEventBus bus)
    {
        _repo   = repo;
        _blob   = blob;
        _hasher = hasher;
        _bus    = bus;
    }

    public async Task<VerifyIntegrityResult> Handle(
        VerifyEvidenceIntegrityCommand cmd, CancellationToken ct)
    {
        var evidence = await _repo.GetByIdAsync(cmd.EvidenceId, cmd.TenantId, ct)
            ?? throw new EvidenceNotFoundException(cmd.EvidenceId);

        // Re-download from blob and recompute hash
        await using var stream = await _blob.DownloadAsync(evidence.BlobUrl, ct);
        var (currentHash, _, _) = await _hasher.ComputeAllAsync(stream, ct);

        var intact = evidence.VerifyIntegrity(currentHash);

        // Publish tampering event if detected
        foreach (var evt in evidence.DomainEvents)
            await _bus.PublishAsync("case-events", evt, ct);
        evidence.ClearEvents();

        return new VerifyIntegrityResult(
            intact, evidence.HashSHA256, currentHash,
            intact
                ? "Evidence integrity verified — hash matches original."
                : $"INTEGRITY FAILURE: stored={evidence.HashSHA256} current={currentHash}");
    }
}

// ─── Transfer Custody Command ─────────────────────────────────────────────────

public record TransferCustodyCommand(
    Guid   EvidenceId,
    string TenantId,
    string FromUser,
    string ToUser,
    string Reason
) : IRequest<Unit>;

public class TransferCustodyHandler : IRequestHandler<TransferCustodyCommand, Unit>
{
    private readonly IEvidenceRepository _repo;
    private readonly IUnitOfWork         _uow;

    public TransferCustodyHandler(IEvidenceRepository repo, IUnitOfWork uow)
    {
        _repo = repo;
        _uow  = uow;
    }

    public async Task<Unit> Handle(TransferCustodyCommand cmd, CancellationToken ct)
    {
        var evidence = await _repo.GetByIdAsync(cmd.EvidenceId, cmd.TenantId, ct)
            ?? throw new EvidenceNotFoundException(cmd.EvidenceId);

        evidence.TransferCustody(cmd.FromUser, cmd.ToUser, cmd.Reason);
        await _uow.SaveChangesAsync(ct);
        return Unit.Value;
    }
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

public interface IEvidenceRepository
{
    Task<Domain.Entities.Evidence?> GetByIdAsync(Guid id, string tenantId, CancellationToken ct);
    Task<IEnumerable<Domain.Entities.Evidence>> GetByCaseAsync(Guid caseId, string tenantId, CancellationToken ct);
    Task AddAsync(Domain.Entities.Evidence evidence, CancellationToken ct);
    Task<bool> HashExistsAsync(string sha256, string tenantId, CancellationToken ct);
    Task<IEnumerable<Domain.Entities.Evidence>> SearchAsync(EvidenceSearchFilter filter, CancellationToken ct);
}

public interface IBlobStorageService
{
    Task<string> UploadAsync(string path, Stream content, string contentType, CancellationToken ct);
    Task<Stream> DownloadAsync(string blobUrl, CancellationToken ct);
    Task DeleteAsync(string blobUrl, CancellationToken ct);
    Task<string> GenerateSasUrlAsync(string blobUrl, TimeSpan expiry, CancellationToken ct);
}

public interface IHashingService
{
    Task<(string sha256, string md5, string sha512)> ComputeAllAsync(Stream stream, CancellationToken ct);
}

public interface IUnitOfWork
{
    Task SaveChangesAsync(CancellationToken ct);
}

public interface IEventBus
{
    Task PublishAsync(string topic, object message, CancellationToken ct);
}

public record EvidenceSearchFilter(
    string  TenantId,
    Guid?   CaseId       = null,
    string? Query        = null,
    EvidenceType?   Type = null,
    EvidenceStatus? Status = null,
    int     Page         = 1,
    int     PageSize     = 20
);

// ─── Exceptions ───────────────────────────────────────────────────────────────

public class EvidenceNotFoundException(Guid id)
    : Exception($"Evidence {id} not found or not accessible.");

public class DuplicateEvidenceException(string hash)
    : Exception($"Evidence with hash {hash} already exists in this case.");
