using System.Security.Cryptography;

namespace NyayaOne.EvidenceService.Domain.Entities;

public enum EvidenceType
{
    Document, Image, Video, Audio, Email,
    DatabaseExport, NetworkLog, MobileData, Financial, Other
}

public enum EvidenceStatus
{
    Pending, Processing, Verified, Quarantined, Produced, Archived
}

public class Evidence
{
    public Guid   Id              { get; private set; }
    public Guid   CaseId          { get; private set; }
    public string TenantId        { get; private set; } = string.Empty;
    public string Title           { get; private set; } = string.Empty;
    public string Description     { get; private set; } = string.Empty;
    public EvidenceType   Type    { get; private set; }
    public EvidenceStatus Status  { get; private set; }

    // File metadata
    public string FileName        { get; private set; } = string.Empty;
    public string BlobUrl         { get; private set; } = string.Empty;
    public long   FileSizeBytes   { get; private set; }
    public string ContentType     { get; private set; } = string.Empty;

    // Cryptographic integrity
    public string HashSHA256      { get; private set; } = string.Empty;
    public string HashMD5         { get; private set; } = string.Empty;
    public string HashSHA512      { get; private set; } = string.Empty;

    // Blockchain anchoring
    public string? BlockchainTxId    { get; private set; }
    public string? BlockchainNetwork { get; private set; }
    public DateTime? BlockchainTimestamp { get; private set; }

    // AI analysis
    public string? AiAnalysisSummary { get; private set; }
    public double? AiConfidenceScore { get; private set; }
    public string? OcrText           { get; private set; }
    public string? ClassifiedAs      { get; private set; }
    public string? Tags              { get; private set; } // JSON array

    // Audit
    public string    CollectedBy     { get; private set; } = string.Empty;
    public string    CollectedFrom   { get; private set; } = string.Empty;
    public DateTime  CollectedAt     { get; private set; }
    public DateTime  CreatedAt       { get; private set; }
    public DateTime  UpdatedAt       { get; private set; }

    private readonly List<CustodyEvent>   _custodyChain  = new();
    private readonly List<object>         _domainEvents  = new();

    public IReadOnlyList<CustodyEvent> CustodyChain => _custodyChain.AsReadOnly();
    public IReadOnlyList<object>       DomainEvents  => _domainEvents.AsReadOnly();

    private Evidence() { }

    public static Evidence Create(
        Guid   caseId,
        string tenantId,
        string title,
        string description,
        EvidenceType type,
        string fileName,
        string blobUrl,
        long   fileSizeBytes,
        string contentType,
        string hashSha256,
        string hashMd5,
        string hashSha512,
        string collectedBy,
        string collectedFrom)
    {
        var evidence = new Evidence
        {
            Id              = Guid.NewGuid(),
            CaseId          = caseId,
            TenantId        = tenantId,
            Title           = title,
            Description     = description,
            Type            = type,
            Status          = EvidenceStatus.Pending,
            FileName        = fileName,
            BlobUrl         = blobUrl,
            FileSizeBytes   = fileSizeBytes,
            ContentType     = contentType,
            HashSHA256      = hashSha256,
            HashMD5         = hashMd5,
            HashSHA512      = hashSha512,
            CollectedBy     = collectedBy,
            CollectedFrom   = collectedFrom,
            CollectedAt     = DateTime.UtcNow,
            CreatedAt       = DateTime.UtcNow,
            UpdatedAt       = DateTime.UtcNow,
        };

        evidence.AddCustodyEvent("COLLECTED", collectedBy,
            $"Evidence collected from {collectedFrom}. SHA-256: {hashSha256}");
        evidence._domainEvents.Add(new EvidenceCreatedEvent(evidence.Id, caseId, tenantId, hashSha256));

        return evidence;
    }

    public void MarkVerified(string verifiedBy)
    {
        if (Status == EvidenceStatus.Quarantined)
            throw new InvalidOperationException("Cannot verify quarantined evidence.");

        Status    = EvidenceStatus.Verified;
        UpdatedAt = DateTime.UtcNow;
        AddCustodyEvent("VERIFIED", verifiedBy, "Hash integrity verified. Evidence admitted to chain of custody.");
        _domainEvents.Add(new EvidenceVerifiedEvent(Id, CaseId, TenantId));
    }

    public void Quarantine(string reason, string actionBy)
    {
        Status    = EvidenceStatus.Quarantined;
        UpdatedAt = DateTime.UtcNow;
        AddCustodyEvent("QUARANTINED", actionBy, $"Evidence quarantined: {reason}");
        _domainEvents.Add(new EvidenceQuarantinedEvent(Id, CaseId, TenantId, reason));
    }

    public void UpdateAiAnalysis(string summary, double confidence, string? ocrText, string? classifiedAs)
    {
        AiAnalysisSummary = summary;
        AiConfidenceScore = confidence;
        OcrText           = ocrText;
        ClassifiedAs      = classifiedAs;
        UpdatedAt         = DateTime.UtcNow;
        AddCustodyEvent("AI_ANALYZED", "AI System",
            $"AI analysis completed. Confidence: {confidence:P0}. Classification: {classifiedAs}");
    }

    public void AnchorToBlockchain(string txId, string network)
    {
        BlockchainTxId       = txId;
        BlockchainNetwork    = network;
        BlockchainTimestamp  = DateTime.UtcNow;
        UpdatedAt            = DateTime.UtcNow;
        AddCustodyEvent("BLOCKCHAIN_ANCHORED", "System",
            $"Evidence hash anchored on {network}. TxID: {txId}");
    }

    public bool VerifyIntegrity(string providedHash)
    {
        var matches = string.Equals(HashSHA256, providedHash, StringComparison.OrdinalIgnoreCase);
        if (!matches)
            _domainEvents.Add(new EvidenceTamperingDetectedEvent(Id, CaseId, TenantId, HashSHA256, providedHash));
        return matches;
    }

    public void TransferCustody(string fromUser, string toUser, string reason)
    {
        AddCustodyEvent("TRANSFERRED", fromUser, $"Custody transferred to {toUser}. Reason: {reason}");
        UpdatedAt = DateTime.UtcNow;
    }

    public void Produce(string producedBy, string productionSetId)
    {
        if (Status != EvidenceStatus.Verified)
            throw new InvalidOperationException("Only verified evidence can be produced.");
        Status    = EvidenceStatus.Produced;
        UpdatedAt = DateTime.UtcNow;
        AddCustodyEvent("PRODUCED", producedBy, $"Produced in set {productionSetId}");
    }

    public void ClearEvents() => _domainEvents.Clear();

    private void AddCustodyEvent(string action, string actor, string details)
    {
        _custodyChain.Add(new CustodyEvent
        {
            Id           = Guid.NewGuid(),
            EvidenceId   = Id,
            Action       = action,
            Actor        = actor,
            Details      = details,
            Timestamp    = DateTime.UtcNow,
            Signature    = ComputeEventSignature(action, actor, details),
        });
    }

    private static string ComputeEventSignature(string action, string actor, string details)
    {
        var data = $"{action}:{actor}:{details}:{DateTime.UtcNow:O}";
        var hash = SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(data));
        return Convert.ToBase64String(hash)[..16];
    }
}

public record CustodyEvent
{
    public Guid     Id          { get; init; }
    public Guid     EvidenceId  { get; init; }
    public string   Action      { get; init; } = string.Empty;
    public string   Actor       { get; init; } = string.Empty;
    public string   Details     { get; init; } = string.Empty;
    public DateTime Timestamp   { get; init; }
    public string   Signature   { get; init; } = string.Empty;
}

// ─── Domain Events ────────────────────────────────────────────────────────────

public record EvidenceCreatedEvent(Guid EvidenceId, Guid CaseId, string TenantId, string Hash);
public record EvidenceVerifiedEvent(Guid EvidenceId, Guid CaseId, string TenantId);
public record EvidenceQuarantinedEvent(Guid EvidenceId, Guid CaseId, string TenantId, string Reason);
public record EvidenceTamperingDetectedEvent(
    Guid EvidenceId, Guid CaseId, string TenantId,
    string ExpectedHash, string ProvidedHash);
