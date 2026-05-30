using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SmartCity.Application.Interfaces;
using SmartCity.Domain.Entities;

namespace SmartCity.Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;
    private readonly ILogger<NotificationService> _logger;

    private readonly string _fcmUrl = "https://fcm.googleapis.com/fcm/send";

    public NotificationService(
        IHttpClientFactory httpFactory,
        IConfiguration config,
        ILogger<NotificationService> logger)
    {
        _http = httpFactory.CreateClient("fcm");
        _config = config;
        _logger = logger;

        var fcmKey = config["Firebase:ServerKey"];
        if (!string.IsNullOrEmpty(fcmKey))
            _http.DefaultRequestHeaders.TryAddWithoutValidation("Authorization", $"key={fcmKey}");
    }

    public async Task SendPushAsync(string deviceToken, string title, string body, object? data = null)
    {
        if (string.IsNullOrWhiteSpace(deviceToken)) return;

        var payload = new
        {
            to = deviceToken,
            notification = new { title, body, sound = "default" },
            data = data ?? new { }
        };

        try
        {
            var response = await _http.PostAsJsonAsync(_fcmUrl, payload);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("FCM push failed for token {Token}: {Error}", deviceToken[..8] + "...", error);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send push notification to device {Token}", deviceToken[..8] + "...");
        }
    }

    public async Task SendPushToMultipleAsync(IEnumerable<string> deviceTokens, string title, string body, object? data = null)
    {
        var tokens = deviceTokens.Where(t => !string.IsNullOrWhiteSpace(t)).ToList();
        if (tokens.Count == 0) return;

        // FCM supports up to 1000 tokens in a multicast
        const int batchSize = 1000;
        for (int i = 0; i < tokens.Count; i += batchSize)
        {
            var batch = tokens.Skip(i).Take(batchSize).ToList();
            var payload = new
            {
                registration_ids = batch,
                notification = new { title, body, sound = "default" },
                data = data ?? new { }
            };

            try
            {
                await _http.PostAsJsonAsync(_fcmUrl, payload);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send batch push notification (batch {Batch})", i / batchSize);
            }
        }
    }

    public async Task SendEmailAsync(string toEmail, string subject, string htmlBody)
    {
        // Integration point — swap with SendGrid, Mailgun, Azure Communication Services etc.
        // Example: SendGrid implementation below
        var sendGridKey = _config["SendGrid:ApiKey"];
        if (string.IsNullOrEmpty(sendGridKey))
        {
            _logger.LogWarning("SendGrid API key not configured — email to {Email} skipped", toEmail);
            return;
        }

        var payload = new
        {
            personalizations = new[] { new { to = new[] { new { email = toEmail } } } },
            from = new { email = _config["SendGrid:FromEmail"] ?? "noreply@smartcity.gov", name = "SmartCity Monitor" },
            subject,
            content = new[] { new { type = "text/html", value = htmlBody } }
        };

        var client = new HttpClient();
        client.DefaultRequestHeaders.TryAddWithoutValidation("Authorization", $"Bearer {sendGridKey}");

        try
        {
            await client.PostAsJsonAsync("https://api.sendgrid.com/v3/mail/send", payload);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", toEmail);
        }
    }

    public Task SendSmsAsync(string phoneNumber, string message)
    {
        // Stub: wire up Twilio or Azure Communication Services
        _logger.LogDebug("SMS to {Phone}: {Message}", phoneNumber, message);
        return Task.CompletedTask;
    }
}
