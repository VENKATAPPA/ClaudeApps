using SmartCity.Application.DTOs;
using SmartCity.Application.Interfaces;
using SmartCity.Domain.Enums;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace SmartCity.Infrastructure.Services;

public class AIDetectionService : IAIDetectionService
{
    private readonly HttpClient _httpClient;
    private readonly IRoadIssueRepository _roadIssueRepo;
    private readonly IGarbageReportRepository _garbageRepo;
    private readonly ILogger<AIDetectionService> _logger;
    private readonly string _aiServiceUrl;

    public AIDetectionService(HttpClient httpClient, IRoadIssueRepository roadIssueRepo,
        IGarbageReportRepository garbageRepo, ILogger<AIDetectionService> logger,
        IConfiguration config)
    {
        _httpClient = httpClient;
        _roadIssueRepo = roadIssueRepo;
        _garbageRepo = garbageRepo;
        _logger = logger;
        _aiServiceUrl = config["AI:ServiceUrl"] ?? "http://ai-service:8000";
    }

    public async Task<AIDetectionResult> DetectAsync(Stream imageStream, string fileName,
        double latitude, double longitude, CancellationToken ct = default)
    {
        try
        {
            using var content = new MultipartFormDataContent();
            using var streamContent = new StreamContent(imageStream);
            content.Add(streamContent, "file", fileName);
            content.Add(new StringContent(latitude.ToString()), "latitude");
            content.Add(new StringContent(longitude.ToString()), "longitude");

            var response = await _httpClient.PostAsync($"{_aiServiceUrl}/api/detect", content, ct);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadAsStringAsync(ct);
            var result = JsonSerializer.Deserialize<AIServiceResponse>(json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (result == null || !result.HasDetection)
                return new AIDetectionResult(false, null, null, 0, "none", [], false, null);

            var issueType = MapIssueType(result.DetectedClass);
            var severity = MapSeverity(result.Confidence, result.DetectedClass);

            return new AIDetectionResult(
                true, issueType, severity, result.Confidence, result.ModelVersion,
                result.Detections.Select(d => new BoundingBox(
                    d.Label, d.Confidence, d.X, d.Y, d.Width, d.Height)).ToList(),
                false, null);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "AI detection failed for {FileName}", fileName);
            return new AIDetectionResult(false, null, null, 0, "error", [], false, null);
        }
    }

    public async Task<bool> IsDuplicateAsync(double lat, double lon, IssueType type,
        double radiusMeters = 50, CancellationToken ct = default)
    {
        var location = new Domain.ValueObjects.GpsLocation(lat, lon);
        var candidates = await _roadIssueRepo.GetDuplicateCandidatesAsync(location, type, radiusMeters, ct);
        return candidates.Any();
    }

    private static IssueType MapIssueType(string detectedClass) => detectedClass.ToLower() switch
    {
        "pothole" => IssueType.Pothole,
        "crack" or "road_crack" => IssueType.RoadCrack,
        "broken_road" => IssueType.BrokenRoad,
        "garbage" or "garbage_pile" => IssueType.GarbagePile,
        "illegal_dump" => IssueType.IllegalDumping,
        "fallen_tree" => IssueType.FallenTree,
        "tree" => IssueType.TreeCounting,
        "waterlog" or "waterlogging" => IssueType.Waterlogging,
        "manhole" or "open_manhole" => IssueType.OpenManhole,
        "streetlight" or "broken_streetlight" => IssueType.BrokenStreetlight,
        "sign_damage" => IssueType.TrafficSignDamage,
        "flood" or "flooded_road" => IssueType.FloodedRoad,
        "debris" => IssueType.ConstructionDebris,
        "dead_animal" => IssueType.DeadAnimal,
        _ => IssueType.Other
    };

    private static IssueSeverity MapSeverity(double confidence, string cls)
    {
        var highRisk = new[] { "open_manhole", "flooded_road", "broken_road", "pothole" };
        if (highRisk.Contains(cls.ToLower()) && confidence > 0.8) return IssueSeverity.Critical;
        if (highRisk.Contains(cls.ToLower())) return IssueSeverity.High;
        if (confidence > 0.75) return IssueSeverity.Medium;
        return IssueSeverity.Low;
    }

    private class AIServiceResponse
    {
        public bool HasDetection { get; set; }
        public string DetectedClass { get; set; } = "";
        public double Confidence { get; set; }
        public string ModelVersion { get; set; } = "";
        public List<DetectionBox> Detections { get; set; } = [];
    }

    private class DetectionBox
    {
        public string Label { get; set; } = "";
        public double Confidence { get; set; }
        public double X { get; set; }
        public double Y { get; set; }
        public double Width { get; set; }
        public double Height { get; set; }
    }
}
