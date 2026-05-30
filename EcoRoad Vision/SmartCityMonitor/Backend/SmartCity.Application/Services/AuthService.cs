using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace SmartCity.Application.Services;

public class AuthService
{
    private readonly IUserRepository _userRepo;
    private readonly IJwtService _jwtService;
    private readonly IAuditLogRepository _auditRepo;
    private readonly ILogger<AuthService> _logger;

    public AuthService(IUserRepository userRepo, IJwtService jwtService,
        IAuditLogRepository auditRepo, ILogger<AuthService> logger)
    {
        _userRepo = userRepo;
        _jwtService = jwtService;
        _auditRepo = auditRepo;
        _logger = logger;
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request,
        string? ipAddress = null, CancellationToken ct = default)
    {
        var user = await _userRepo.GetByEmailAsync(request.Email, ct)
            ?? throw new UnauthorizedAccessException("Invalid credentials.");

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            await _auditRepo.AddAsync(AuditLog.CreateFailure(
                "Login", "User", user.Id.ToString(), user.Email, "Invalid password", ipAddress), ct);
            throw new UnauthorizedAccessException("Invalid credentials.");
        }

        var accessToken = _jwtService.GenerateAccessToken(
            user.Id.ToString(), user.Email, user.Role.ToString());
        var refreshToken = _jwtService.GenerateRefreshToken();

        user.SetRefreshToken(refreshToken, DateTime.UtcNow.AddDays(7));
        user.RecordLogin();
        await _userRepo.UpdateAsync(user, ct);

        await _auditRepo.AddAsync(AuditLog.Create(
            "Login", "User", user.Id.ToString(), user.Id.ToString(), user.Email, ipAddress), ct);

        return new AuthResponse(accessToken, refreshToken,
            DateTime.UtcNow.AddHours(1), MapToProfile(user));
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request,
        CancellationToken ct = default)
    {
        var existing = await _userRepo.GetByEmailAsync(request.Email, ct);
        if (existing != null) throw new InvalidOperationException("Email already registered.");

        var hash = BCrypt.Net.BCrypt.HashPassword(request.Password, 12);
        var user = User.Create(request.Email, hash, request.FirstName,
            request.LastName, request.Role, request.PhoneNumber);

        await _userRepo.AddAsync(user, ct);

        var accessToken = _jwtService.GenerateAccessToken(
            user.Id.ToString(), user.Email, user.Role.ToString());
        var refreshToken = _jwtService.GenerateRefreshToken();
        user.SetRefreshToken(refreshToken, DateTime.UtcNow.AddDays(7));
        await _userRepo.UpdateAsync(user, ct);

        return new AuthResponse(accessToken, refreshToken,
            DateTime.UtcNow.AddHours(1), MapToProfile(user));
    }

    public async Task<AuthResponse> RefreshTokenAsync(RefreshTokenRequest request,
        CancellationToken ct = default)
    {
        var user = await _userRepo.GetByRefreshTokenAsync(request.RefreshToken, ct)
            ?? throw new UnauthorizedAccessException("Invalid refresh token.");

        if (user.RefreshTokenExpiry < DateTime.UtcNow)
            throw new UnauthorizedAccessException("Refresh token expired.");

        var accessToken = _jwtService.GenerateAccessToken(
            user.Id.ToString(), user.Email, user.Role.ToString());
        var newRefresh = _jwtService.GenerateRefreshToken();
        user.SetRefreshToken(newRefresh, DateTime.UtcNow.AddDays(7));
        await _userRepo.UpdateAsync(user, ct);

        return new AuthResponse(accessToken, newRefresh,
            DateTime.UtcNow.AddHours(1), MapToProfile(user));
    }

    private static UserProfileDto MapToProfile(User u) => new(
        u.Id.ToString(), u.Email, u.FullName, u.FirstName, u.LastName,
        u.PhoneNumber, u.AvatarUrl, u.Role.ToString(), u.Status.ToString(),
        u.ContributionScore, u.TotalDetections, u.LastLoginAt);
}
