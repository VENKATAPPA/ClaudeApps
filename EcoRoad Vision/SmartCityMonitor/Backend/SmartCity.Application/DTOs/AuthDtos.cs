using SmartCity.Domain.Enums;

namespace SmartCity.Application.DTOs;

public record LoginRequest(string Email, string Password);

public record RegisterRequest(
    string Email,
    string Password,
    string FirstName,
    string LastName,
    string? PhoneNumber,
    UserRole Role = UserRole.Citizen
);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime ExpiresAt,
    UserProfileDto User
);

public record RefreshTokenRequest(string RefreshToken);

public record UserProfileDto(
    string Id,
    string Email,
    string FullName,
    string FirstName,
    string LastName,
    string? PhoneNumber,
    string? AvatarUrl,
    string Role,
    string Status,
    int ContributionScore,
    int TotalDetections,
    DateTime? LastLoginAt
);

public record UpdateProfileRequest(
    string FirstName,
    string LastName,
    string? PhoneNumber
);

public record ChangePasswordRequest(
    string CurrentPassword,
    string NewPassword
);

public record RegisterDeviceTokenRequest(string DeviceToken);
