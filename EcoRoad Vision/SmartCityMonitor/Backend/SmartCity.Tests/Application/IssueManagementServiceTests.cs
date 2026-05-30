using FluentAssertions;
using Microsoft.Extensions.Logging;
using Moq;
using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Application.Services;
using SmartCity.Domain.Entities;
using SmartCity.Domain.Enums;
using Xunit;

namespace SmartCity.Tests.Application;

public class IssueManagementServiceTests
{
    private readonly Mock<IRoadIssueRepository> _issueRepo  = new();
    private readonly Mock<IMediaService>        _media      = new();
    private readonly Mock<IAIDetectionService>  _ai         = new();
    private readonly Mock<IGeocodingService>    _geo        = new();
    private readonly Mock<INotificationService> _notify     = new();
    private readonly Mock<IRealtimeHub>         _hub        = new();
    private readonly Mock<IUserRepository>      _userRepo   = new();
    private readonly Mock<ILogger<IssueManagementService>> _logger = new();

    private IssueManagementService BuildSut() =>
        new(_issueRepo.Object, _media.Object, _ai.Object, _geo.Object,
            _notify.Object, _hub.Object, _userRepo.Object, _logger.Object);

    private AISubmitRequest MakeRequest(string severity = "Medium") => new(
        Latitude:     12.9716,
        Longitude:    77.5946,
        DetectedClass: "Pothole",
        Confidence:   0.92f,
        Severity:     severity,
        DeviceId:     "device-001",
        PhotoBase64:  null,
        PhotoFileName: null
    );

    [Fact]
    public async Task SubmitAIDetection_NoDuplicate_CreatesIssue()
    {
        _issueRepo.Setup(r => r.FindNearbyAsync(
                It.IsAny<double>(), It.IsAny<double>(), It.IsAny<double>(), It.IsAny<int>()))
            .ReturnsAsync(new List<RoadIssue>());

        _issueRepo.Setup(r => r.CreateAsync(It.IsAny<RoadIssue>())).Returns(Task.CompletedTask);
        _geo.Setup(g => g.ReverseGeocodeAsync(It.IsAny<double>(), It.IsAny<double>())).ReturnsAsync("Test Address");
        _hub.Setup(h => h.BroadcastIssueCreatedAsync(It.IsAny<RoadIssueDto>())).Returns(Task.CompletedTask);

        var sut    = BuildSut();
        var result = await sut.SubmitAIDetectionAsync(MakeRequest(), submittedByUserId: Guid.NewGuid());

        result.Should().NotBeNull();
        result.IssueType.Should().Be("Pothole");
        _issueRepo.Verify(r => r.CreateAsync(It.IsAny<RoadIssue>()), Times.Once);
    }

    [Fact]
    public async Task SubmitAIDetection_NearbyDuplicate_ReturnsDuplicate()
    {
        var existing = RoadIssue.CreateFromAI(
            12.9716, 77.5946, IssueType.Pothole, IssueSeverity.Medium,
            0.95f, "v1", Guid.NewGuid());

        _issueRepo.Setup(r => r.FindNearbyAsync(
                It.IsAny<double>(), It.IsAny<double>(), It.IsAny<double>(), It.IsAny<int>()))
            .ReturnsAsync(new List<RoadIssue> { existing });

        var sut    = BuildSut();
        var result = await sut.SubmitAIDetectionAsync(MakeRequest(), submittedByUserId: Guid.NewGuid());

        // Should return mapped existing issue, not create a new one
        _issueRepo.Verify(r => r.CreateAsync(It.IsAny<RoadIssue>()), Times.Never);
        result.Should().NotBeNull();
    }

    [Fact]
    public async Task SubmitAIDetection_HighSeverity_SendsAlert()
    {
        _issueRepo.Setup(r => r.FindNearbyAsync(
                It.IsAny<double>(), It.IsAny<double>(), It.IsAny<double>(), It.IsAny<int>()))
            .ReturnsAsync(new List<RoadIssue>());
        _issueRepo.Setup(r => r.CreateAsync(It.IsAny<RoadIssue>())).Returns(Task.CompletedTask);
        _geo.Setup(g => g.ReverseGeocodeAsync(It.IsAny<double>(), It.IsAny<double>())).ReturnsAsync((string?)null);
        _hub.Setup(h => h.BroadcastIssueCreatedAsync(It.IsAny<RoadIssueDto>())).Returns(Task.CompletedTask);
        _hub.Setup(h => h.BroadcastCriticalAlertAsync(It.IsAny<RoadIssueDto>())).Returns(Task.CompletedTask);

        _userRepo.Setup(r => r.GetSupervisorsWithDeviceTokensAsync()).ReturnsAsync(new List<User>());

        var sut = BuildSut();
        await sut.SubmitAIDetectionAsync(MakeRequest("Critical"), submittedByUserId: Guid.NewGuid());

        _hub.Verify(h => h.BroadcastCriticalAlertAsync(It.IsAny<RoadIssueDto>()), Times.Once);
    }
}
