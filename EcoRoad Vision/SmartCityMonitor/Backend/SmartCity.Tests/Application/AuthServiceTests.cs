using FluentAssertions;
using Microsoft.Extensions.Logging;
using Moq;
using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Application.Services;
using SmartCity.Domain.Entities;
using SmartCity.Domain.Enums;
using Xunit;

namespace SmartCity.Tests.Application;

public class AuthServiceTests
{
    private readonly Mock<IUserRepository>      _userRepo   = new();
    private readonly Mock<IJwtService>          _jwt        = new();
    private readonly Mock<INotificationService> _notify     = new();
    private readonly Mock<ILogger<AuthService>> _logger     = new();

    private AuthService BuildSut() =>
        new(_userRepo.Object, _jwt.Object, _notify.Object, _logger.Object);

    [Fact]
    public async Task Login_ValidCredentials_ReturnsTokens()
    {
        var user = User.Create("Test User", "test@city.gov", BCrypt.Net.BCrypt.HashPassword("Password1!"), "555-0100");
        _userRepo.Setup(r => r.GetByEmailAsync("test@city.gov")).ReturnsAsync(user);
        _jwt.Setup(j => j.GenerateAccessToken(It.IsAny<User>())).Returns("access-token");
        _jwt.Setup(j => j.GenerateRefreshToken()).Returns("refresh-token");
        _userRepo.Setup(r => r.UpdateAsync(It.IsAny<User>())).Returns(Task.CompletedTask);

        var sut    = BuildSut();
        var result = await sut.LoginAsync(new LoginRequest("test@city.gov", "Password1!"));

        result.AccessToken.Should().Be("access-token");
        result.RefreshToken.Should().Be("refresh-token");
    }

    [Fact]
    public async Task Login_WrongPassword_Throws()
    {
        var user = User.Create("Test", "test@city.gov", BCrypt.Net.BCrypt.HashPassword("correct"), "555-0100");
        _userRepo.Setup(r => r.GetByEmailAsync("test@city.gov")).ReturnsAsync(user);

        var sut = BuildSut();
        var act = () => sut.LoginAsync(new LoginRequest("test@city.gov", "wrong"));

        await act.Should().ThrowAsync<UnauthorizedAccessException>();
    }

    [Fact]
    public async Task Login_UnknownEmail_Throws()
    {
        _userRepo.Setup(r => r.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync((User?)null);

        var sut = BuildSut();
        var act = () => sut.LoginAsync(new LoginRequest("nobody@city.gov", "pass"));

        await act.Should().ThrowAsync<UnauthorizedAccessException>();
    }

    [Fact]
    public async Task Register_DuplicateEmail_Throws()
    {
        var existing = User.Create("Existing", "dup@city.gov", "hash", "555-0100");
        _userRepo.Setup(r => r.GetByEmailAsync("dup@city.gov")).ReturnsAsync(existing);

        var sut = BuildSut();
        var act = () => sut.RegisterAsync(new RegisterRequest("dup@city.gov", "Pass1!", "Dup User", "555-0100"));

        await act.Should().ThrowAsync<InvalidOperationException>()
                 .WithMessage("*already*");
    }

    [Fact]
    public async Task Register_NewUser_ReturnsTokens()
    {
        _userRepo.Setup(r => r.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync((User?)null);
        _userRepo.Setup(r => r.CreateAsync(It.IsAny<User>())).Returns(Task.CompletedTask);
        _jwt.Setup(j => j.GenerateAccessToken(It.IsAny<User>())).Returns("at");
        _jwt.Setup(j => j.GenerateRefreshToken()).Returns("rt");

        var sut    = BuildSut();
        var result = await sut.RegisterAsync(new RegisterRequest("new@city.gov", "Secure1!", "New User", "555-0200"));

        result.AccessToken.Should().Be("at");
        result.RefreshToken.Should().Be("rt");
    }
}
