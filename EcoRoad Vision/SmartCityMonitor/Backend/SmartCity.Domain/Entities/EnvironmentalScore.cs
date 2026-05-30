namespace SmartCity.Domain.Entities;

public class EnvironmentalScore : BaseEntity
{
    public string WardName { get; private set; } = string.Empty;
    public string MunicipalZoneId { get; private set; } = string.Empty;
    public double RoadQualityScore { get; private set; }
    public double CleanlinessScore { get; private set; }
    public double GreenCoverScore { get; private set; }
    public double InfrastructureScore { get; private set; }
    public double OverallScore { get; private set; }
    public int TotalRoadIssues { get; private set; }
    public int ResolvedRoadIssues { get; private set; }
    public int TotalGarbageReports { get; private set; }
    public int ResolvedGarbageReports { get; private set; }
    public int TotalTreeCount { get; private set; }
    public int HealthyTreeCount { get; private set; }
    public string ScoreGrade { get; private set; } = "C";
    public DateTime ScoredAt { get; private set; }
    public string? PreviousGrade { get; private set; }
    public double ScoreChange { get; private set; }

    private EnvironmentalScore() { }

    public static EnvironmentalScore Calculate(string ward, string zoneId,
        int totalRoadIssues, int resolvedRoadIssues,
        int totalGarbage, int resolvedGarbage,
        int totalTrees, int healthyTrees)
    {
        var roadScore = totalRoadIssues == 0 ? 100.0 :
            (resolvedRoadIssues / (double)totalRoadIssues) * 100;
        var cleanScore = totalGarbage == 0 ? 100.0 :
            (resolvedGarbage / (double)totalGarbage) * 100;
        var greenScore = totalTrees == 0 ? 50.0 :
            (healthyTrees / (double)totalTrees) * 100;
        var infraScore = Math.Min(100, 70 + (resolvedRoadIssues * 2));

        var overall = (roadScore * 0.35) + (cleanScore * 0.30) +
                      (greenScore * 0.20) + (infraScore * 0.15);

        return new EnvironmentalScore
        {
            WardName = ward,
            MunicipalZoneId = zoneId,
            RoadQualityScore = Math.Round(roadScore, 2),
            CleanlinessScore = Math.Round(cleanScore, 2),
            GreenCoverScore = Math.Round(greenScore, 2),
            InfrastructureScore = Math.Round(infraScore, 2),
            OverallScore = Math.Round(overall, 2),
            TotalRoadIssues = totalRoadIssues,
            ResolvedRoadIssues = resolvedRoadIssues,
            TotalGarbageReports = totalGarbage,
            ResolvedGarbageReports = resolvedGarbage,
            TotalTreeCount = totalTrees,
            HealthyTreeCount = healthyTrees,
            ScoreGrade = GetGrade(overall),
            ScoredAt = DateTime.UtcNow
        };
    }

    private static string GetGrade(double score) => score switch
    {
        >= 90 => "A+",
        >= 80 => "A",
        >= 70 => "B",
        >= 60 => "C",
        >= 50 => "D",
        _ => "F"
    };

    public void SetPreviousGrade(string grade, double previousScore)
    {
        PreviousGrade = grade;
        ScoreChange = Math.Round(OverallScore - previousScore, 2);
    }
}
