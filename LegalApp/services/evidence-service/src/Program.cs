using Azure.Storage.Blobs;
using MediatR;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using NyayaOne.EvidenceService.Application.Evidence.Commands;
using NyayaOne.EvidenceService.Infrastructure;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ─── Auth ──────────────────────────────────────────────────────────────────────
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Secret"]
                    ?? throw new InvalidOperationException("JWT secret not configured"))),
            ValidateIssuer   = true,
            ValidIssuer      = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience    = builder.Configuration["Jwt:Audience"],
            ClockSkew        = TimeSpan.FromSeconds(30),
        };
    });

builder.Services.AddAuthorization(o =>
{
    o.AddPolicy("EvidenceRead",          p => p.RequireClaim("permissions", "evidence:read", "*"));
    o.AddPolicy("EvidenceUpload",        p => p.RequireClaim("permissions", "evidence:upload", "*"));
    o.AddPolicy("EvidenceExport",        p => p.RequireClaim("permissions", "evidence:export", "*"));
    o.AddPolicy("EvidenceChainOfCustody",p => p.RequireClaim("permissions", "evidence:chain_of_custody", "*"));
});

// ─── Application Services ──────────────────────────────────────────────────────
builder.Services.AddMediatR(cfg =>
    cfg.RegisterServicesFromAssembly(typeof(UploadEvidenceCommandHandler).Assembly));

builder.Services.AddScoped<IEvidenceRepository, PostgresEvidenceRepository>();
builder.Services.AddScoped<IUnitOfWork,         EfUnitOfWork>();
builder.Services.AddScoped<IBlobStorageService, AzureBlobStorageService>();
builder.Services.AddScoped<IHashingService,     Sha256HashingService>();
builder.Services.AddScoped<IEventBus,           ServiceBusEventBus>();

// ─── Azure Blob Storage ────────────────────────────────────────────────────────
builder.Services.AddSingleton(_ =>
    new BlobServiceClient(builder.Configuration["Azure:StorageConnectionString"]));

// ─── PostgreSQL via EF Core ────────────────────────────────────────────────────
builder.Services.AddNpgsql<EvidenceDbContext>(
    builder.Configuration.GetConnectionString("Postgres"));

// ─── Redis cache ──────────────────────────────────────────────────────────────
builder.Services.AddStackExchangeRedisCache(o =>
    o.Configuration = builder.Configuration.GetConnectionString("Redis"));

// ─── Rate Limiting ─────────────────────────────────────────────────────────────
builder.Services.AddRateLimiter(o =>
{
    o.AddSlidingWindowLimiter("ApiPolicy", cfg =>
    {
        cfg.Window            = TimeSpan.FromMinutes(1);
        cfg.SegmentsPerWindow = 6;
        cfg.PermitLimit       = 500;
        cfg.QueueLimit        = 50;
    });
});

// ─── Observability ────────────────────────────────────────────────────────────
builder.Services.AddOpenTelemetry()
    .WithTracing(t => t.AddAspNetCoreInstrumentation().AddNpgsqlInstrumentation()
        .AddOtlpExporter(o => o.Endpoint = new Uri(
            builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"] ?? "http://jaeger-collector:4317")));

builder.Services.AddHealthChecks()
    .AddNpgsql(builder.Configuration.GetConnectionString("Postgres")!)
    .AddRedis(builder.Configuration.GetConnectionString("Redis")!);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "NyayaOne Evidence Service", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new() { Type = Microsoft.OpenApi.Models.SecuritySchemeType.Http, Scheme = "bearer" });
});

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health/ready");
app.MapHealthChecks("/health/live");

app.Run();
