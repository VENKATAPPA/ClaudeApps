using Microsoft.Extensions.Options;
using System.Net.Http.Json;
using System.Text.Json;

namespace NyayaVerse.NotificationService.Application.Services;

public interface INotificationService
{
    Task SendPushAsync(PushNotificationRequest request, CancellationToken ct = default);
    Task SendEmailAsync(EmailNotificationRequest request, CancellationToken ct = default);
    Task SendSmsAsync(SmsNotificationRequest request, CancellationToken ct = default);
    Task SendBulkAsync(IList<NotificationRequest> requests, CancellationToken ct = default);
}

public class NotificationService(
    IOptions<NotificationSettings> settings,
    HttpClient httpClient,
    ILogger<NotificationService> logger) : INotificationService
{
    private readonly NotificationSettings _settings = settings.Value;

    public async Task SendPushAsync(PushNotificationRequest request, CancellationToken ct = default)
    {
        logger.LogInformation("Sending push notification to user {UserId}", request.UserId);

        // Azure Notification Hubs integration
        var payload = new
        {
            notification = new { title = request.Title, body = request.Body },
            data = request.Data
        };

        try
        {
            var response = await httpClient.PostAsJsonAsync(
                $"{_settings.FcmEndpoint}/send",
                new { to = request.DeviceToken, notification = payload.notification, data = payload.data },
                ct);

            if (!response.IsSuccessStatusCode)
                logger.LogWarning("Push notification failed for user {UserId}: {Status}", request.UserId, response.StatusCode);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Push notification error for user {UserId}", request.UserId);
        }
    }

    public async Task SendEmailAsync(EmailNotificationRequest request, CancellationToken ct = default)
    {
        logger.LogInformation("Sending email to {Email}", request.To);

        // Azure Communication Services or SendGrid
        var payload = new
        {
            personalizations = new[] { new { to = new[] { new { email = request.To, name = request.ToName } } } },
            from = new { email = _settings.FromEmail, name = "NyayaVerse AI" },
            subject = request.Subject,
            content = new[]
            {
                new { type = "text/html", value = request.HtmlBody },
                new { type = "text/plain", value = request.TextBody ?? StripHtml(request.HtmlBody) }
            }
        };

        var httpRequest = new HttpRequestMessage(HttpMethod.Post, "https://api.sendgrid.com/v3/mail/send")
        {
            Content = JsonContent.Create(payload)
        };
        httpRequest.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _settings.SendGridApiKey);

        try
        {
            await httpClient.SendAsync(httpRequest, ct);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Email notification failed to {Email}", request.To);
        }
    }

    public async Task SendSmsAsync(SmsNotificationRequest request, CancellationToken ct = default)
    {
        logger.LogInformation("Sending SMS to {Phone}", request.PhoneNumber[^4..]);
        // Twilio / MSG91 integration
        await Task.CompletedTask;
    }

    public async Task SendBulkAsync(IList<NotificationRequest> requests, CancellationToken ct = default)
    {
        var tasks = requests.Select(r => r switch
        {
            PushNotificationRequest push => SendPushAsync(push, ct),
            EmailNotificationRequest email => SendEmailAsync(email, ct),
            SmsNotificationRequest sms => SendSmsAsync(sms, ct),
            _ => Task.CompletedTask
        });
        await Task.WhenAll(tasks);
    }

    private static string StripHtml(string html) =>
        System.Text.RegularExpressions.Regex.Replace(html, "<[^>]*>", "");
}

public abstract record NotificationRequest(Guid UserId, string Title, string Body);
public record PushNotificationRequest(Guid UserId, string Title, string Body, string? DeviceToken, Dictionary<string, string>? Data = null) : NotificationRequest(UserId, Title, Body);
public record EmailNotificationRequest(Guid UserId, string Title, string Body, string To, string? ToName, string Subject, string HtmlBody, string? TextBody = null) : NotificationRequest(UserId, Title, Body);
public record SmsNotificationRequest(Guid UserId, string Title, string Body, string PhoneNumber) : NotificationRequest(UserId, Title, Body);

public class NotificationSettings
{
    public string FcmEndpoint { get; set; } = "https://fcm.googleapis.com/fcm";
    public string FcmServerKey { get; set; } = default!;
    public string SendGridApiKey { get; set; } = default!;
    public string FromEmail { get; set; } = "noreply@nyayaverse.in";
    public string AzureNotificationHubConnection { get; set; } = default!;
}
