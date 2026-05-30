using MediatR;
using Microsoft.AspNetCore.Identity;
using NyayaVerse.IdentityService.Application.Services;
using NyayaVerse.IdentityService.Domain.Entities;
using NyayaVerse.IdentityService.Infrastructure.Data;
using NyayaVerse.SharedKernel.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace NyayaVerse.IdentityService.Application.Commands;

public record LoginCommand(string Email, string Password, string? IpAddress) : IRequest<Result<AuthResponse>>;

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTime AccessTokenExpiry,
    DateTime RefreshTokenExpiry,
    UserInfo User
);

public record UserInfo(
    Guid Id,
    string Email,
    string FullName,
    string UserType,
    IList<string> Roles,
    bool IsVerified,
    string Language
);

public class LoginCommandHandler(
    UserManager<ApplicationUser> userManager,
    ITokenService tokenService,
    IdentityDbContext dbContext,
    IOptions<JwtSettings> jwtSettings) : IRequestHandler<LoginCommand, Result<AuthResponse>>
{
    public async Task<Result<AuthResponse>> Handle(LoginCommand request, CancellationToken ct)
    {
        var user = await userManager.FindByEmailAsync(request.Email);
        if (user is null || !user.IsActive)
            return Result<AuthResponse>.Failure("Invalid credentials.");

        var passwordValid = await userManager.CheckPasswordAsync(user, request.Password);
        if (!passwordValid)
            return Result<AuthResponse>.Failure("Invalid credentials.");

        var roles = await userManager.GetRolesAsync(user);
        var accessToken = await tokenService.GenerateAccessTokenAsync(user, roles);
        var refreshToken = tokenService.GenerateRefreshToken();

        var rt = new RefreshToken
        {
            UserId = user.Id,
            Token = refreshToken,
            ExpiresAt = DateTime.UtcNow.AddDays(jwtSettings.Value.RefreshTokenExpiryDays),
            CreatedByIp = request.IpAddress
        };

        dbContext.RefreshTokens.Add(rt);
        user.LastLoginAt = DateTime.UtcNow;
        await dbContext.SaveChangesAsync(ct);

        return Result<AuthResponse>.Success(new AuthResponse(
            accessToken,
            refreshToken,
            DateTime.UtcNow.AddMinutes(jwtSettings.Value.AccessTokenExpiryMinutes),
            rt.ExpiresAt,
            new UserInfo(user.Id, user.Email!, user.FullName!, user.UserType.ToString(), roles, user.IsVerified, user.PreferredLanguage ?? "en")
        ));
    }
}
