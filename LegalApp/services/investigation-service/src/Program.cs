using MediatR;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using NyayaOne.InvestigationService.Application.Investigations.Commands;
using NyayaOne.InvestigationService.Infrastructure.Services;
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
    o.AddPolicy("InvestigationCreate",  p => p.RequireClaim("permissions", "investigation:create", "*"));
    o.AddPolicy("InvestigationRead",    p => p.RequireClaim("permissions", "investigation:read",   "*"));
    o.AddPolicy("InvestigationAnalyze", p => p.RequireClaim("permissions", "investigation:analyze","*"));
});

// ─── Application ──────────────────────────────────────────────────────────────
builder.Services.AddMediatR(cfg =>
    cfg.RegisterServicesFromAssembly(typeof(CreateInvestigationHandler).Assembly));

builder.Services.AddScoped<IInvestigationRepository, PostgresInvestigationRepository>();
builder.Services.AddScoped<IUnitOfWork,              EfInvestigationUnitOfWork>();
builder.Services.AddScoped<IAiAnalysisService,       HttpAiAnalysisService>();
builder.Services.AddScoped<IEventBus,                ServiceBusEventBus>();
builder.Services.AddSingleton<IGraphService,         Neo4jGraphService>();

// ─── PostgreSQL ────────────────────────────────────────────────────────────────
builder.Services.AddNpgsql<InvestigationDbContext>(
    builder.Configuration.GetConnectionString("Postgres"));

// ─── Neo4j ────────────────────────────────────────────────────────────────────
// Registered as singleton via Neo4jGraphService constructor (IDriver is managed internally)

// ─── HTTP clients for AI services ─────────────────────────────────────────────
builder.Services.AddHttpClient<HttpAiAnalysisService>(c =>
    c.BaseAddress = new Uri(builder.Configuration["Services:RagService"] ?? "http://rag-service:8001"));

// ─── Observability ────────────────────────────────────────────────────────────
builder.Services.AddOpenTelemetry()
    .WithTracing(t => t.AddAspNetCoreInstrumentation().AddNpgsqlInstrumentation()
        .AddOtlpExporter(o => o.Endpoint = new Uri(
            builder.Configuration["OTEL_EXPORTER_OTLP_ENDPOINT"] ?? "http://jaeger-collector:4317")));

builder.Services.AddHealthChecks()
    .AddNpgsql(builder.Configuration.GetConnectionString("Postgres")!);

builder.Services.AddRateLimiter(o => o.AddSlidingWindowLimiter("ApiPolicy", cfg =>
{
    cfg.Window            = TimeSpan.FromMinutes(1);
    cfg.SegmentsPerWindow = 6;
    cfg.PermitLimit       = 300;
    cfg.QueueLimit        = 30;
}));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
    c.SwaggerDoc("v1", new() { Title = "NyayaOne Investigation Service", Version = "v1" }));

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

// ─── Repository + EF stubs ────────────────────────────────────────────────────

public class InvestigationDbContext : Microsoft.EntityFrameworkCore.DbContext
{
    public InvestigationDbContext(Microsoft.EntityFrameworkCore.DbContextOptions<InvestigationDbContext> opts)
        : base(opts) { }

    public Microsoft.EntityFrameworkCore.DbSet<NyayaOne.InvestigationService.Domain.Entities.Investigation> Investigations { get; set; } = null!;
}

public class PostgresInvestigationRepository : IInvestigationRepository
{
    private readonly InvestigationDbContext _ctx;
    public PostgresInvestigationRepository(InvestigationDbContext ctx) => _ctx = ctx;

    public async Task<NyayaOne.InvestigationService.Domain.Entities.Investigation?> GetByIdAsync(
        Guid id, string tenantId, CancellationToken ct)
    {
        await _ctx.Database.ExecuteSqlRawAsync($"SET app.current_tenant_id = '{tenantId}'", ct);
        return await _ctx.Investigations.FindAsync(new object[] { id }, ct);
    }

    public Task<IEnumerable<NyayaOne.InvestigationService.Domain.Entities.Investigation>> GetByCaseAsync(
        Guid caseId, string tenantId, CancellationToken ct)
        => Task.FromResult(_ctx.Investigations
            .Where(i => i.CaseId == caseId && i.TenantId == tenantId)
            .AsEnumerable());

    public async Task AddAsync(
        NyayaOne.InvestigationService.Domain.Entities.Investigation investigation, CancellationToken ct)
        => await _ctx.Investigations.AddAsync(investigation, ct);
}

public class EfInvestigationUnitOfWork : IUnitOfWork
{
    private readonly InvestigationDbContext _ctx;
    public EfInvestigationUnitOfWork(InvestigationDbContext ctx) => _ctx = ctx;
    public Task SaveChangesAsync(CancellationToken ct) => _ctx.SaveChangesAsync(ct);
}

public class HttpAiAnalysisService : IAiAnalysisService
{
    private readonly HttpClient _http;
    public HttpAiAnalysisService(HttpClient http) => _http = http;

    public Task ScoreSubjectRiskAsync(Guid subjectId, string tenantId, CancellationToken ct)
        => Task.CompletedTask; // async fire-and-forget via RAG service

    public async Task<string> GenerateGraphNarrativeAsync(
        Guid investigationId, List<PathResult> paths, List<ClusterResult> clusters, CancellationToken ct)
    {
        var response = await _http.PostAsJsonAsync("/api/v1/investigate/narrative",
            new { investigationId, paths, clusters }, ct);
        if (!response.IsSuccessStatusCode) return "AI narrative unavailable.";
        var result = await response.Content.ReadFromJsonAsync<dynamic>(ct);
        return result?.narrative?.ToString() ?? "No narrative generated.";
    }
}

public class ServiceBusEventBus : IEventBus
{
    private readonly ILogger<ServiceBusEventBus> _logger;
    public ServiceBusEventBus(ILogger<ServiceBusEventBus> logger) => _logger = logger;
    public Task PublishAsync(string topic, object message, CancellationToken ct)
    {
        _logger.LogInformation("[EventBus] → {Topic}", topic);
        return Task.CompletedTask;
    }
}
