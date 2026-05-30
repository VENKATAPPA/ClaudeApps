using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SmartCity.Application.Interfaces;
using SmartCity.Infrastructure.Azure;
using SmartCity.Infrastructure.Repositories;
using SmartCity.Infrastructure.Services;

namespace SmartCity.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // ── HTTP clients ──────────────────────────────────────────────────────
        services.AddHttpClient("fcm", c =>
        {
            c.Timeout = TimeSpan.FromSeconds(10);
        });

        services.AddHttpClient("azuremaps", c =>
        {
            c.BaseAddress = new Uri("https://atlas.microsoft.com/");
            c.Timeout = TimeSpan.FromSeconds(10);
        });

        services.AddHttpClient<IAIDetectionService, AIDetectionService>(c =>
        {
            var baseUrl = configuration["AI:ServiceUrl"] ?? "http://localhost:8000";
            c.BaseAddress = new Uri(baseUrl);
            c.Timeout = TimeSpan.FromSeconds(30);
        });

        // ── Repositories ──────────────────────────────────────────────────────
        services.AddScoped<IRoadIssueRepository, RoadIssueRepository>();
        services.AddScoped<IGarbageRepository, GarbageRepository>();
        services.AddScoped<ITreeRepository, TreeRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<INotificationRepository, NotificationRepository>();

        // ── Application services ──────────────────────────────────────────────
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IIssueManagementService, IssueManagementService>();
        services.AddScoped<IAnalyticsService, AnalyticsService>();
        services.AddScoped<IGeocodingService, GeocodingService>();

        // ── Infrastructure services ───────────────────────────────────────────
        services.AddSingleton<IMediaService, BlobStorageService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IJwtService, JwtService>();

        return services;
    }
}
