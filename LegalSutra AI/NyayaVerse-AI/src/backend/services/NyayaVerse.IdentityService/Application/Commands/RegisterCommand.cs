using MediatR;
using Microsoft.AspNetCore.Identity;
using NyayaVerse.IdentityService.Application.Services;
using NyayaVerse.IdentityService.Domain.Entities;
using NyayaVerse.SharedKernel.Common;

namespace NyayaVerse.IdentityService.Application.Commands;

public record RegisterCommand(
    string FirstName,
    string LastName,
    string Email,
    string Password,
    string PhoneNumber,
    UserType UserType,
    string? BarCouncilNumber,
    string? PreferredLanguage
) : IRequest<Result<AuthResponse>>;

public class RegisterCommandHandler(
    UserManager<ApplicationUser> userManager,
    ITokenService tokenService,
    IOptions<JwtSettings> jwtSettings) : IRequestHandler<RegisterCommand, Result<AuthResponse>>
{
    public async Task<Result<AuthResponse>> Handle(RegisterCommand request, CancellationToken ct)
    {
        var existing = await userManager.FindByEmailAsync(request.Email);
        if (existing is not null)
            return Result<AuthResponse>.Failure("An account with this email already exists.");

        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email,
            UserName = request.Email,
            PhoneNumber = request.PhoneNumber,
            UserType = request.UserType,
            BarCouncilNumber = request.BarCouncilNumber,
            PreferredLanguage = request.PreferredLanguage ?? "en",
            IsVerified = request.UserType == UserType.Citizen,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        };

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
            return Result<AuthResponse>.Failure(result.Errors.Select(e => e.Description));

        var roleName = request.UserType.ToString();
        await userManager.AddToRoleAsync(user, roleName);

        var roles = await userManager.GetRolesAsync(user);
        var accessToken = await tokenService.GenerateAccessTokenAsync(user, roles);
        var refreshToken = tokenService.GenerateRefreshToken();

        return Result<AuthResponse>.Success(new AuthResponse(
            accessToken,
            refreshToken,
            DateTime.UtcNow.AddMinutes(jwtSettings.Value.AccessTokenExpiryMinutes),
            DateTime.UtcNow.AddDays(jwtSettings.Value.RefreshTokenExpiryDays),
            new UserInfo(user.Id, user.Email!, user.FullName!, user.UserType.ToString(), roles, user.IsVerified, user.PreferredLanguage!)
        ));
    }
}

// workaround for missing using statement
file class IOptions<T>
{
    public T Value { get; set; } = default!;
}
