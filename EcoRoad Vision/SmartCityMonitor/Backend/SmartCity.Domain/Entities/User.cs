using SmartCity.Domain.Enums;

namespace SmartCity.Domain.Entities;

public class User : BaseEntity
{
    public string Email { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public string? PhoneNumber { get; private set; }
    public string? AvatarUrl { get; private set; }
    public UserRole Role { get; private set; }
    public UserStatus Status { get; private set; }
    public string? Department { get; private set; }
    public string? MunicipalZoneId { get; private set; }
    public int ContributionScore { get; private set; }
    public int TotalDetections { get; private set; }
    public string? DeviceToken { get; private set; }
    public string? RefreshToken { get; private set; }
    public DateTime? RefreshTokenExpiry { get; private set; }
    public DateTime? LastLoginAt { get; private set; }

    public string FullName => $"{FirstName} {LastName}";

    private User() { }

    public static User Create(string email, string passwordHash, string firstName,
        string lastName, UserRole role, string? phone = null)
    {
        return new User
        {
            Email = email.ToLowerInvariant(),
            PasswordHash = passwordHash,
            FirstName = firstName,
            LastName = lastName,
            Role = role,
            PhoneNumber = phone,
            Status = UserStatus.Active,
            ContributionScore = 0,
            TotalDetections = 0
        };
    }

    public void UpdateProfile(string firstName, string lastName, string? phone, string updatedBy)
    {
        FirstName = firstName;
        LastName = lastName;
        PhoneNumber = phone;
        MarkUpdated(updatedBy);
    }

    public void SetRefreshToken(string token, DateTime expiry)
    {
        RefreshToken = token;
        RefreshTokenExpiry = expiry;
    }

    public void SetDeviceToken(string token) => DeviceToken = token;

    public void RecordLogin() => LastLoginAt = DateTime.UtcNow;

    public void AddContributionPoints(int points)
    {
        ContributionScore += points;
        TotalDetections++;
    }

    public void Deactivate(string by) => Status = UserStatus.Inactive;
}
