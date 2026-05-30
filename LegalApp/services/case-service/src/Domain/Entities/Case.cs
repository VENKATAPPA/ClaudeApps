using System;
using System.Collections.Generic;

namespace NyayaOne.CaseService.Domain.Entities;

public class Case : BaseEntity, IAggregateRoot
{
    public string TenantId { get; private set; } = string.Empty;
    public string CaseNumber { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public CaseStatus Status { get; private set; }
    public CasePriority Priority { get; private set; }
    public CaseType CaseType { get; private set; }
    public string? Court { get; private set; }
    public DateTime FilingDate { get; private set; }
    public DateTime? NextHearingDate { get; private set; }
    public decimal AIRiskScore { get; private set; }
    public bool IsArchived { get; private set; }

    private readonly List<CaseAttorney> _attorneys = new();
    private readonly List<CaseClient> _clients = new();
    private readonly List<CaseTag> _tags = new();
    private readonly List<CaseJurisdiction> _jurisdictions = new();
    private readonly List<DomainEvent> _domainEvents = new();

    public IReadOnlyList<CaseAttorney> Attorneys => _attorneys.AsReadOnly();
    public IReadOnlyList<CaseClient> Clients => _clients.AsReadOnly();
    public IReadOnlyList<CaseTag> Tags => _tags.AsReadOnly();
    public IReadOnlyList<DomainEvent> DomainEvents => _domainEvents.AsReadOnly();

    // EF Core constructor
    private Case() { }

    public static Case Create(
        string tenantId,
        string title,
        string description,
        CaseType caseType,
        CasePriority priority,
        string? court,
        DateTime filingDate,
        string createdBy)
    {
        var legalCase = new Case
        {
            Id = Guid.NewGuid().ToString(),
            TenantId = tenantId,
            CaseNumber = GenerateCaseNumber(caseType),
            Title = title,
            Description = description,
            CaseType = caseType,
            Priority = priority,
            Status = CaseStatus.Pending,
            Court = court,
            FilingDate = filingDate,
            AIRiskScore = 0,
            IsArchived = false,
            CreatedAt = DateTime.UtcNow,
            CreatedBy = createdBy,
        };

        legalCase._domainEvents.Add(new CaseCreatedDomainEvent(legalCase.Id, tenantId, title));
        return legalCase;
    }

    public void UpdateStatus(CaseStatus newStatus, string updatedBy)
    {
        var previousStatus = Status;
        Status = newStatus;
        UpdatedAt = DateTime.UtcNow;
        UpdatedBy = updatedBy;
        _domainEvents.Add(new CaseStatusChangedDomainEvent(Id, previousStatus, newStatus));
    }

    public void ScheduleHearing(DateTime hearingDate, string updatedBy)
    {
        NextHearingDate = hearingDate;
        Status = CaseStatus.HearingScheduled;
        UpdatedAt = DateTime.UtcNow;
        UpdatedBy = updatedBy;
        _domainEvents.Add(new HearingScheduledDomainEvent(Id, hearingDate));
    }

    public void UpdateAIRiskScore(decimal score)
    {
        AIRiskScore = Math.Clamp(score, 0, 100);
        UpdatedAt = DateTime.UtcNow;
    }

    public void AssignAttorney(string userId, string role)
    {
        if (_attorneys.Exists(a => a.UserId == userId)) return;
        _attorneys.Add(new CaseAttorney(Id, userId, role));
    }

    public void AddTag(string tag)
    {
        if (!_tags.Exists(t => t.Name == tag))
            _tags.Add(new CaseTag(Id, tag));
    }

    public void Archive(string archivedBy)
    {
        IsArchived = true;
        Status = CaseStatus.Archived;
        UpdatedAt = DateTime.UtcNow;
        UpdatedBy = archivedBy;
    }

    private static string GenerateCaseNumber(CaseType type)
    {
        var prefix = type switch
        {
            CaseType.Criminal => "CRM",
            CaseType.Civil => "CIV",
            CaseType.Arbitration => "ARB",
            CaseType.Investigation => "INV",
            CaseType.Compliance => "CMP",
            CaseType.Corporate => "CRP",
            _ => "NYO",
        };
        return $"{prefix}-{DateTime.UtcNow.Year}-{Random.Shared.Next(1000, 9999):D4}";
    }

    public void ClearDomainEvents() => _domainEvents.Clear();
}

public abstract class BaseEntity
{
    public string Id { get; protected set; } = string.Empty;
    public DateTime CreatedAt { get; protected set; }
    public string CreatedBy { get; protected set; } = string.Empty;
    public DateTime? UpdatedAt { get; protected set; }
    public string? UpdatedBy { get; protected set; }
}

public interface IAggregateRoot { }

public enum CaseStatus
{
    Pending,
    Active,
    HearingScheduled,
    UnderReview,
    Closed,
    Archived,
    Appeal,
}

public enum CasePriority { Critical, High, Medium, Low }

public enum CaseType { Civil, Criminal, Arbitration, Investigation, Compliance, Corporate }

public record CaseAttorney(string CaseId, string UserId, string Role);
public record CaseClient(string CaseId, string ClientId);
public record CaseTag(string CaseId, string Name);
public record CaseJurisdiction(string CaseId, string State);

public abstract record DomainEvent(string EventId = "", DateTime OccurredAt = default);
public record CaseCreatedDomainEvent(string CaseId, string TenantId, string Title)
    : DomainEvent(Guid.NewGuid().ToString(), DateTime.UtcNow);
public record CaseStatusChangedDomainEvent(string CaseId, CaseStatus From, CaseStatus To)
    : DomainEvent(Guid.NewGuid().ToString(), DateTime.UtcNow);
public record HearingScheduledDomainEvent(string CaseId, DateTime HearingDate)
    : DomainEvent(Guid.NewGuid().ToString(), DateTime.UtcNow);
