using Microsoft.AspNetCore.Identity;
using NyayaVerse.SharedKernel.Domain;

namespace NyayaVerse.IdentityService.Domain.Entities;

public class ApplicationUser : IdentityUser<Guid>
{
    public string FirstName { get; set; } = default!;
    public string LastName { get; set; } = default!;
    public string? FullName => $"{FirstName} {LastName}".Trim();
    public UserType UserType { get; set; }
    public string? PreferredLanguage { get; set; } = "en";
    public bool IsVerified { get; set; }
    public string? VerificationDocumentUrl { get; set; }
    public string? BarCouncilNumber { get; set; }
    public string? JudgeDesignation { get; set; }
    public string? CourtId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastLoginAt { get; set; }
    public bool IsActive { get; set; } = true;
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }
    public string? ProfilePictureUrl { get; set; }
    public string? AadhaarVerified { get; set; }

    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}

public enum UserType
{
    Citizen = 0,
    Lawyer = 1,
    Judge = 2,
    GovernmentOfficial = 3,
    LegalResearcher = 4,
    LawFirmAdmin = 5,
    SystemAdmin = 6
}
