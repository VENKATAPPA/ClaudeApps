using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NyayaVerse.IdentityService.Application.Commands;
using NyayaVerse.IdentityService.Domain.Entities;

namespace NyayaVerse.IdentityService.API.Controllers;

[ApiController]
[Route("api/v1/auth")]
[Produces("application/json")]
public class AuthController(IMediator mediator) : ControllerBase
{
    /// <summary>Authenticate a user and return JWT tokens</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(AuthResponse), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Login([FromBody] LoginCommand command)
    {
        var cmd = command with { IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString() };
        var result = await mediator.Send(cmd);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { errors = result.Errors });
    }

    /// <summary>Register a new user account</summary>
    [HttpPost("register")]
    [ProducesResponseType(typeof(AuthResponse), 201)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Register([FromBody] RegisterCommand command)
    {
        var result = await mediator.Send(command);
        return result.IsSuccess ? CreatedAtAction(nameof(Login), result.Value) : BadRequest(new { errors = result.Errors });
    }

    /// <summary>Refresh access token using refresh token</summary>
    [HttpPost("refresh")]
    [ProducesResponseType(typeof(AuthResponse), 200)]
    [ProducesResponseType(401)]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenCommand command)
    {
        var cmd = command with { IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString() };
        var result = await mediator.Send(cmd);
        return result.IsSuccess ? Ok(result.Value) : Unauthorized(new { errors = result.Errors });
    }

    /// <summary>Revoke a refresh token (logout)</summary>
    [HttpPost("revoke")]
    [Authorize]
    [ProducesResponseType(204)]
    public async Task<IActionResult> Revoke([FromBody] RevokeTokenCommand command)
    {
        var result = await mediator.Send(command);
        return result.IsSuccess ? NoContent() : BadRequest(new { errors = result.Errors });
    }

    /// <summary>Send password reset email</summary>
    [HttpPost("forgot-password")]
    [ProducesResponseType(204)]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordCommand command)
    {
        await mediator.Send(command);
        return NoContent();
    }

    /// <summary>Verify email address</summary>
    [HttpGet("verify-email")]
    [ProducesResponseType(200)]
    public async Task<IActionResult> VerifyEmail([FromQuery] string token, [FromQuery] string email)
    {
        var result = await mediator.Send(new VerifyEmailCommand(email, token));
        return result.IsSuccess ? Ok(new { message = "Email verified successfully." }) : BadRequest(result.Error);
    }
}

// Stub commands for compilation
public record RefreshTokenCommand(string RefreshToken, string? IpAddress) : IRequest<Result<AuthResponse>>;
public record RevokeTokenCommand(string Token) : IRequest<Result>;
public record ForgotPasswordCommand(string Email) : IRequest;
public record VerifyEmailCommand(string Email, string Token) : IRequest<Result>;

// Result import
using NyayaVerse.SharedKernel.Common;
