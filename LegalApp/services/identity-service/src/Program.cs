using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NyayaOne.IdentityService;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ─── Configuration ────────────────────────────────────────────────────────────
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("JWT Key not configured");
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "nyayaone.ai";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "nyayaone-platform";

// ─── Services ─────────────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "NyayaOne Identity Service", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new()
    {
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Enter JWT token",
    });
});

// Database
builder.Services.AddDbContext<IdentityDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("Postgres")));

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
        };
        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = ctx =>
            {
                ctx.HttpContext.Items["AuthError"] = ctx.Exception.Message;
                return Task.CompletedTask;
            },
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireTenantAdmin", policy =>
        policy.RequireClaim("role", "tenant_admin", "super_admin"));
    options.AddPolicy("RequireAttorney", policy =>
        policy.RequireClaim("role", "attorney", "tenant_admin", "super_admin"));
    options.AddPolicy("RequireInvestigator", policy =>
        policy.RequireClaim("role", "investigator", "tenant_admin", "super_admin"));
});

// Redis for token blacklisting
builder.Services.AddStackExchangeRedisCache(options =>
    options.Configuration = builder.Configuration.GetConnectionString("Redis"));

// DI registrations
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ITenantRepository, TenantRepository>();
builder.Services.AddScoped<ITokenService, JwtTokenService>();
builder.Services.AddScoped<IPasswordService, BcryptPasswordService>();
builder.Services.AddScoped<IMfaService, TotpMfaService>();
builder.Services.AddScoped<IAzureAdService, AzureAdService>();
builder.Services.AddScoped<IAuditLogger, AuditLogger>();

// Azure AD B2C
builder.Services.AddAuthentication()
    .AddMicrosoftIdentityWebApp(builder.Configuration.GetSection("AzureAd"), "AzureAd");

// Rate limiting
builder.Services.AddRateLimiter(options =>
{
    options.AddFixedWindowLimiter("LoginPolicy", cfg =>
    {
        cfg.PermitLimit = 5;
        cfg.Window = TimeSpan.FromMinutes(15);
    });
    options.AddFixedWindowLimiter("ApiPolicy", cfg =>
    {
        cfg.PermitLimit = 1000;
        cfg.Window = TimeSpan.FromMinutes(1);
    });
});

// Health Checks
builder.Services.AddHealthChecks()
    .AddNpgsql(builder.Configuration.GetConnectionString("Postgres")!)
    .AddRedis(builder.Configuration.GetConnectionString("Redis")!);

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
        policy.WithOrigins(
            "https://app.nyayaone.ai",
            "https://localhost:3000"
        )
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials());
});

builder.Services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();

// ─── Application Build ────────────────────────────────────────────────────────
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("FrontendPolicy");
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");

// Auto-migrate DB
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();
    db.Database.Migrate();
}

app.Run();

// ─── Placeholder Interfaces ───────────────────────────────────────────────────
namespace NyayaOne.IdentityService
{
    using Microsoft.EntityFrameworkCore;
    public class IdentityDbContext(DbContextOptions<IdentityDbContext> options) : DbContext(options);
    public interface IUserRepository { }
    public interface ITenantRepository { }
    public interface ITokenService { }
    public interface IPasswordService { }
    public interface IMfaService { }
    public interface IAzureAdService { }
    public interface IAuditLogger { }
    public class UserRepository : IUserRepository { }
    public class TenantRepository : ITenantRepository { }
    public class JwtTokenService : ITokenService { }
    public class BcryptPasswordService : IPasswordService { }
    public class TotpMfaService : IMfaService { }
    public class AzureAdService : IAzureAdService { }
    public class AuditLogger : IAuditLogger { }
}
