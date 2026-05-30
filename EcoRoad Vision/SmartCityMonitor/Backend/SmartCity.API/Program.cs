using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using SmartCity.API.Hubs;
using SmartCity.API.Middleware;
using SmartCity.Application.Interfaces;
using SmartCity.Application.Services;
using SmartCity.Infrastructure.Azure;
using SmartCity.Infrastructure.Repositories;
using SmartCity.Infrastructure.Services;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ── Configuration ──────────────────────────────────────────────────────────────
var config = builder.Configuration;
var connectionString = config.GetConnectionString("DefaultConnection")!;
var jwtSecret = config["JWT:Secret"]!;
var jwtIssuer = config["JWT:Issuer"] ?? "SmartCityAPI";
var jwtAudience = config["JWT:Audience"] ?? "SmartCityClients";

// ── Controllers ────────────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// ── API Versioning ─────────────────────────────────────────────────────────────
builder.Services.AddApiVersioning(opt =>
{
    opt.DefaultApiVersion = new(1, 0);
    opt.AssumeDefaultVersionWhenUnspecified = true;
    opt.ReportApiVersions = true;
});

// ── Swagger ────────────────────────────────────────────────────────────────────
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "SmartCity API",
        Version = "v1",
        Description = "EcoRoad Vision — AI-powered Smart Road & Environmental Monitoring"
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        In = ParameterLocation.Header,
        Description = "Enter Bearer {token}",
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            Array.Empty<string>()
        }
    });
});

// ── JWT Authentication ─────────────────────────────────────────────────────────
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateIssuer = true, ValidIssuer = jwtIssuer,
            ValidateAudience = true, ValidAudience = jwtAudience,
            ValidateLifetime = true, ClockSkew = TimeSpan.Zero
        };
        // Support SignalR token from query string
        opt.Events = new JwtBearerEvents
        {
            OnMessageReceived = ctx =>
            {
                var token = ctx.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(token) &&
                    ctx.HttpContext.Request.Path.StartsWithSegments("/hubs"))
                    ctx.Token = token;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// ── SignalR ────────────────────────────────────────────────────────────────────
builder.Services.AddSignalR().AddStackExchangeRedis(
    config["Redis:Connection"] ?? "localhost:6379");

// ── CORS ───────────────────────────────────────────────────────────────────────
builder.Services.AddCors(opt => opt.AddPolicy("SmartCityPolicy", policy =>
    policy.WithOrigins(
        config.GetSection("AllowedOrigins").Get<string[]>()
        ?? ["http://localhost:3000", "http://localhost:3001"])
    .AllowAnyMethod()
    .AllowAnyHeader()
    .AllowCredentials()));

// ── Application Services ───────────────────────────────────────────────────────
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<IssueManagementService>();

// ── Infrastructure ─────────────────────────────────────────────────────────────
builder.Services.AddSingleton<IJwtService, JwtService>();
builder.Services.AddScoped<IRoadIssueRepository>(_ => new RoadIssueRepository(connectionString));
builder.Services.AddScoped<IUserRepository>(_ => new UserRepository(connectionString));
builder.Services.AddScoped<IGarbageReportRepository>(_ => new GarbageReportRepository(connectionString));
builder.Services.AddScoped<ITreeDetectionRepository>(_ => new TreeDetectionRepository(connectionString));
builder.Services.AddScoped<INotificationRepository>(_ => new NotificationRepository(connectionString));
builder.Services.AddScoped<IEnvironmentalScoreRepository>(_ => new EnvironmentalScoreRepository(connectionString));
builder.Services.AddScoped<IAuditLogRepository>(_ => new AuditLogRepository(connectionString));

builder.Services.AddScoped<IMediaService>(sp =>
    new BlobStorageService(
        config["Azure:BlobStorage:ConnectionString"]!,
        sp.GetRequiredService<ILogger<BlobStorageService>>()));

builder.Services.AddHttpClient<IAIDetectionService, AIDetectionService>();
builder.Services.AddScoped<IRealtimeHub, MonitoringHub>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();

// ── Health Checks ──────────────────────────────────────────────────────────────
builder.Services.AddHealthChecks()
    .AddSqlServer(connectionString, name: "sqlserver")
    .AddRedis(config["Redis:Connection"] ?? "localhost:6379", name: "redis")
    .AddUrlGroup(new Uri(config["AI:ServiceUrl"] + "/health"), name: "ai-service");

// ── Application Insights ───────────────────────────────────────────────────────
builder.Services.AddApplicationInsightsTelemetry();

// ── Rate Limiting ──────────────────────────────────────────────────────────────
builder.Services.AddRateLimiter(opt =>
{
    opt.AddFixedWindowLimiter("api", limiterOpt =>
    {
        limiterOpt.Window = TimeSpan.FromMinutes(1);
        limiterOpt.PermitLimit = 100;
    });
    opt.AddFixedWindowLimiter("auth", limiterOpt =>
    {
        limiterOpt.Window = TimeSpan.FromMinutes(15);
        limiterOpt.PermitLimit = 10;
    });
});

// ── Memory Cache ───────────────────────────────────────────────────────────────
builder.Services.AddMemoryCache();
builder.Services.AddResponseCompression();

var app = builder.Build();

// ── Pipeline ───────────────────────────────────────────────────────────────────
app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseMiddleware<RequestLoggingMiddleware>();

if (app.Environment.IsDevelopment() || app.Environment.IsStaging())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "SmartCity API v1");
        c.RoutePrefix = "api-docs";
    });
}

app.UseHttpsRedirection();
app.UseResponseCompression();
app.UseCors("SmartCityPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapControllers();
app.MapHub<MonitoringHub>("/hubs/monitoring");
app.MapHealthChecks("/health");

app.Run();
