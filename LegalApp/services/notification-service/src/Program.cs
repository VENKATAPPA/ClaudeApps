using Azure.Messaging.ServiceBus;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using NyayaOne.NotificationService.Hubs;
using NyayaOne.NotificationService.Workers;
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
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Secret"]!)),
            ValidateIssuer   = true,
            ValidIssuer      = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience    = builder.Configuration["Jwt:Audience"],
        };

        // Allow JWT via query string for SignalR WebSocket handshake
        o.Events = new JwtBearerEvents
        {
            OnMessageReceived = ctx =>
            {
                var token = ctx.Request.Query["access_token"];
                if (!string.IsNullOrEmpty(token) &&
                    ctx.HttpContext.Request.Path.StartsWithSegments("/hubs"))
                {
                    ctx.Token = token;
                }
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

// ─── SignalR ──────────────────────────────────────────────────────────────────
builder.Services.AddSignalR(o =>
{
    o.EnableDetailedErrors      = builder.Environment.IsDevelopment();
    o.KeepAliveInterval         = TimeSpan.FromSeconds(15);
    o.ClientTimeoutInterval     = TimeSpan.FromSeconds(30);
    o.MaximumReceiveMessageSize = 32 * 1024; // 32 KB
})
.AddAzureSignalR(builder.Configuration["Azure:SignalR:ConnectionString"]
    ?? throw new InvalidOperationException("Azure SignalR connection string required"));

// ─── Azure Service Bus ────────────────────────────────────────────────────────
builder.Services.AddSingleton(_ =>
    new ServiceBusClient(builder.Configuration["Azure:ServiceBus:ConnectionString"]));

// ─── Background Worker ────────────────────────────────────────────────────────
builder.Services.AddHostedService<ServiceBusConsumer>();

// ─── Redis backplane for SignalR (multi-instance) ────────────────────────────
// builder.Services.AddSignalR().AddStackExchangeRedis(builder.Configuration.GetConnectionString("Redis")!);

// ─── Health checks ────────────────────────────────────────────────────────────
builder.Services.AddHealthChecks();

builder.Services.AddCors(o => o.AddPolicy("SignalRPolicy", p =>
    p.WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
        ?? ["http://localhost:3000"])
     .AllowAnyHeader()
     .AllowAnyMethod()
     .AllowCredentials()));

var app = builder.Build();

app.UseCors("SignalRPolicy");
app.UseAuthentication();
app.UseAuthorization();

app.MapHub<NotificationHub>("/hubs/notifications");
app.MapHealthChecks("/health/ready");
app.MapHealthChecks("/health/live");

app.Run();
