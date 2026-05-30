using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using NyayaOne.IdentityService;
using System.ComponentModel.DataAnnotations;

namespace NyayaOne.IdentityService.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController : ControllerBase
{
    private readonly ITokenService _tokenService;
    private readonly IPasswordService _passwordService;
    private readonly IMfaService _mfaService;
    private readonly IUserRepository _userRepository;
    private readonly IAuditLogger _auditLogger;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        ITokenService tokenService,
        IPasswordService passwordService,
        IMfaService mfaService,
        IUserRepository userRepository,
        IAuditLogger auditLogger,
        ILogger<AuthController> logger)
    {
        _tokenService = tokenService;
        _passwordService = passwordService;
        _mfaService = mfaService;
        _userRepository = userRepository;
        _auditLogger = auditLogger;
        _logger = logger;
    }

    /// <summary>Login with email/password — returns MFA challenge if enabled</summary>
    [HttpPost("login")]
    [EnableRateLimiting("LoginPolicy")]
    [ProducesResponseType(typeof(LoginResponse), 200)]
    [ProducesResponseType(401)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        // Validate credentials (stub — full implementation in service layer)
        await Task.Delay(100); // Simulate async

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";

        // Return MFA challenge
        return Ok(new LoginResponse(
            RequiresMfa: true,
            MfaToken: Guid.NewGuid().ToString(),
            AccessToken: null,
            RefreshToken: null,
            User: null
        ));
    }

    /// <summary>Complete MFA verification and get tokens</summary>
    [HttpPost("mfa/verify")]
    [EnableRateLimiting("LoginPolicy")]
    [ProducesResponseType(typeof(LoginResponse), 200)]
    [ProducesResponseType(401)]
    public async Task<IActionResult> VerifyMfa([FromBody] MfaVerifyRequest request)
    {
        await Task.Delay(50);

        return Ok(new LoginResponse(
            RequiresMfa: false,
            MfaToken: null,
            AccessToken: "eyJhbGciOiJSUzI1NiJ9...",
            RefreshToken: Guid.NewGuid().ToString(),
            User: new UserDto("usr_001", "admin@firm.in", "Admin User", "tenant_admin", "TEN001")
        ));
    }

    /// <summary>Refresh access token</summary>
    [HttpPost("refresh")]
    [ProducesResponseType(typeof(TokenRefreshResponse), 200)]
    public async Task<IActionResult> RefreshToken([FromBody] TokenRefreshRequest request)
    {
        await Task.Delay(50);
        return Ok(new TokenRefreshResponse(
            AccessToken: "eyJhbGciOiJSUzI1NiJ9...",
            ExpiresAt: DateTime.UtcNow.AddHours(1)
        ));
    }

    /// <summary>Logout and invalidate tokens</summary>
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        await Task.Delay(50);
        return NoContent();
    }

    /// <summary>Get current user profile</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(UserDto), 200)]
    public IActionResult GetMe()
    {
        return Ok(new UserDto("usr_001", "admin@firm.in", "Admin User", "tenant_admin", "TEN001"));
    }

    /// <summary>Setup TOTP MFA</summary>
    [HttpPost("mfa/setup")]
    [Authorize]
    [ProducesResponseType(typeof(MfaSetupResponse), 200)]
    public async Task<IActionResult> SetupMfa()
    {
        await Task.Delay(50);
        return Ok(new MfaSetupResponse(
            QrCode: "data:image/png;base64,...",
            SecretKey: "JBSWY3DPEHPK3PXP",
            BackupCodes: ["abc123", "def456", "ghi789", "jkl012", "mno345"]
        ));
    }

    /// <summary>Change password</summary>
    [HttpPost("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        await Task.Delay(50);
        return NoContent();
    }
}

// ─── Request / Response DTOs ──────────────────────────────────────────────────

public record LoginRequest(
    [Required][EmailAddress] string Email,
    [Required][MinLength(8)] string Password,
    string? TenantDomain = null
);

public record MfaVerifyRequest(
    [Required] string MfaToken,
    [Required][StringLength(6, MinimumLength = 6)] string Code
);

public record TokenRefreshRequest([Required] string RefreshToken);

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required][MinLength(12)] string NewPassword
);

public record LoginResponse(
    bool RequiresMfa,
    string? MfaToken,
    string? AccessToken,
    string? RefreshToken,
    UserDto? User
);

public record TokenRefreshResponse(string AccessToken, DateTime ExpiresAt);

public record MfaSetupResponse(string QrCode, string SecretKey, List<string> BackupCodes);

public record UserDto(string Id, string Email, string Name, string Role, string TenantId);
