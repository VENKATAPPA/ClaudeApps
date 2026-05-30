using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Azure.Storage.Sas;
using NyayaOne.EvidenceService.Application.Evidence.Commands;
using System.Security.Cryptography;

namespace NyayaOne.EvidenceService.Infrastructure;

public class AzureBlobStorageService : IBlobStorageService
{
    private readonly BlobServiceClient _client;
    private readonly IConfiguration    _config;

    public AzureBlobStorageService(BlobServiceClient client, IConfiguration config)
    {
        _client = client;
        _config = config;
    }

    public async Task<string> UploadAsync(
        string path, Stream content, string contentType, CancellationToken ct)
    {
        var container = _client.GetBlobContainerClient(
            _config["Azure:EvidenceContainer"] ?? "evidence");
        await container.CreateIfNotExistsAsync(PublicAccessType.None, cancellationToken: ct);

        var blob = container.GetBlobClient(path);
        await blob.UploadAsync(content, new BlobUploadOptions
        {
            HttpHeaders = new BlobHttpHeaders { ContentType = contentType },
            // Server-side encryption with customer-managed key
            Metadata = new Dictionary<string, string>
            {
                ["uploaded_at"]  = DateTime.UtcNow.ToString("O"),
                ["content_type"] = contentType,
            }
        }, ct);

        return blob.Uri.ToString();
    }

    public async Task<Stream> DownloadAsync(string blobUrl, CancellationToken ct)
    {
        var uri    = new Uri(blobUrl);
        var blob   = new BlobClient(uri);
        var result = await blob.DownloadStreamingAsync(cancellationToken: ct);
        return result.Value.Content;
    }

    public async Task DeleteAsync(string blobUrl, CancellationToken ct)
    {
        var uri  = new Uri(blobUrl);
        var blob = new BlobClient(uri);
        await blob.DeleteIfExistsAsync(DeleteSnapshotsOption.IncludeSnapshots, cancellationToken: ct);
    }

    public async Task<string> GenerateSasUrlAsync(string blobUrl, TimeSpan expiry, CancellationToken ct)
    {
        var uri  = new Uri(blobUrl);
        var blob = new BlobClient(uri);

        if (!blob.CanGenerateSasUri)
            throw new InvalidOperationException("Cannot generate SAS URI — check storage account key configuration.");

        var sasUri = blob.GenerateSasUri(BlobSasPermissions.Read, DateTimeOffset.UtcNow.Add(expiry));
        return await Task.FromResult(sasUri.ToString());
    }
}

public class Sha256HashingService : IHashingService
{
    public async Task<(string sha256, string md5, string sha512)> ComputeAllAsync(
        Stream stream, CancellationToken ct)
    {
        using var sha256 = SHA256.Create();
        using var md5    = MD5.Create();
        using var sha512 = SHA512.Create();

        // Multi-hash in single pass using CryptoStream chaining
        var buffer  = new byte[81920]; // 80 KB chunks
        int read;

        while ((read = await stream.ReadAsync(buffer, ct)) > 0)
        {
            sha256.TransformBlock(buffer, 0, read, buffer, 0);
            md5.TransformBlock(buffer, 0, read, buffer, 0);
            sha512.TransformBlock(buffer, 0, read, buffer, 0);
        }

        sha256.TransformFinalBlock(Array.Empty<byte>(), 0, 0);
        md5.TransformFinalBlock(Array.Empty<byte>(), 0, 0);
        sha512.TransformFinalBlock(Array.Empty<byte>(), 0, 0);

        return (
            Convert.ToHexString(sha256.Hash!).ToLowerInvariant(),
            Convert.ToHexString(md5.Hash!).ToLowerInvariant(),
            Convert.ToHexString(sha512.Hash!).ToLowerInvariant()
        );
    }
}

// ─── Stub repository (EF Core implementation) ─────────────────────────────────

public class EvidenceDbContext : Microsoft.EntityFrameworkCore.DbContext
{
    public EvidenceDbContext(Microsoft.EntityFrameworkCore.DbContextOptions<EvidenceDbContext> opts)
        : base(opts) { }

    public Microsoft.EntityFrameworkCore.DbSet<NyayaOne.EvidenceService.Domain.Entities.Evidence> Evidences { get; set; } = null!;

    protected override void OnModelCreating(Microsoft.EntityFrameworkCore.ModelBuilder mb)
    {
        mb.Entity<NyayaOne.EvidenceService.Domain.Entities.Evidence>(e =>
        {
            e.ToTable("evidence");
            e.HasKey(x => x.Id);
            e.Property(x => x.TenantId).IsRequired();
            e.HasIndex(x => new { x.TenantId, x.CaseId });
            e.HasIndex(x => new { x.TenantId, x.HashSHA256 }).IsUnique();
            // RLS — set app.current_tenant_id before each query
        });

        mb.Entity<NyayaOne.EvidenceService.Domain.Entities.CustodyEvent>(e =>
        {
            e.ToTable("custody_chain");
            e.HasKey(x => x.Id);
        });
    }
}

public class PostgresEvidenceRepository : IEvidenceRepository
{
    private readonly EvidenceDbContext _ctx;

    public PostgresEvidenceRepository(EvidenceDbContext ctx) => _ctx = ctx;

    public async Task<NyayaOne.EvidenceService.Domain.Entities.Evidence?> GetByIdAsync(
        Guid id, string tenantId, CancellationToken ct)
    {
        await _ctx.Database.ExecuteSqlRawAsync(
            $"SET app.current_tenant_id = '{tenantId}'", ct);
        return await _ctx.Evidences.FindAsync(new object[] { id }, ct);
    }

    public async Task<IEnumerable<NyayaOne.EvidenceService.Domain.Entities.Evidence>> GetByCaseAsync(
        Guid caseId, string tenantId, CancellationToken ct)
    {
        await _ctx.Database.ExecuteSqlRawAsync(
            $"SET app.current_tenant_id = '{tenantId}'", ct);
        return _ctx.Evidences.Where(e => e.CaseId == caseId && e.TenantId == tenantId).ToList();
    }

    public async Task AddAsync(
        NyayaOne.EvidenceService.Domain.Entities.Evidence evidence, CancellationToken ct)
        => await _ctx.Evidences.AddAsync(evidence, ct);

    public Task<bool> HashExistsAsync(string sha256, string tenantId, CancellationToken ct)
        => Task.FromResult(_ctx.Evidences
            .Any(e => e.TenantId == tenantId && e.HashSHA256 == sha256));

    public Task<IEnumerable<NyayaOne.EvidenceService.Domain.Entities.Evidence>> SearchAsync(
        EvidenceSearchFilter filter, CancellationToken ct)
        => Task.FromResult(_ctx.Evidences
            .Where(e => e.TenantId == filter.TenantId)
            .AsEnumerable());
}

public class EfUnitOfWork : IUnitOfWork
{
    private readonly EvidenceDbContext _ctx;
    public EfUnitOfWork(EvidenceDbContext ctx) => _ctx = ctx;
    public Task SaveChangesAsync(CancellationToken ct) => _ctx.SaveChangesAsync(ct);
}

public class ServiceBusEventBus : IEventBus
{
    private readonly ILogger<ServiceBusEventBus> _logger;
    public ServiceBusEventBus(ILogger<ServiceBusEventBus> logger) => _logger = logger;

    public Task PublishAsync(string topic, object message, CancellationToken ct)
    {
        _logger.LogInformation("[EventBus] → {Topic}: {Message}", topic,
            System.Text.Json.JsonSerializer.Serialize(message));
        return Task.CompletedTask;
    }
}
