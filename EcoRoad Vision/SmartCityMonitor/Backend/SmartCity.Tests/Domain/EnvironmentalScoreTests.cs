using FluentAssertions;
using SmartCity.Domain.Entities;
using Xunit;

namespace SmartCity.Tests.Domain;

public class EnvironmentalScoreTests
{
    [Theory]
    [InlineData(100, 100, 100, 100, "A+")]
    [InlineData(80, 80, 80, 80, "A")]
    [InlineData(70, 70, 70, 70, "B")]
    [InlineData(60, 60, 60, 60, "C")]
    [InlineData(45, 45, 45, 45, "D")]
    [InlineData(30, 30, 30, 30, "F")]
    public void Calculate_CorrectGrade(double road, double clean, double green, double infra, string expectedGrade)
    {
        var score = EnvironmentalScore.Calculate(Guid.NewGuid(), road, clean, green, infra);
        score.LetterGrade.Should().Be(expectedGrade);
    }

    [Fact]
    public void Calculate_WeightedFormula_Correct()
    {
        // road 35% + clean 30% + green 20% + infra 15%
        // 100*0.35 + 0*0.30 + 0*0.20 + 0*0.15 = 35
        var score = EnvironmentalScore.Calculate(Guid.NewGuid(), 100, 0, 0, 0);
        score.OverallScore.Should().BeApproximately(35, 0.01);
    }

    [Fact]
    public void Calculate_AllZero_IsF()
    {
        var score = EnvironmentalScore.Calculate(Guid.NewGuid(), 0, 0, 0, 0);
        score.LetterGrade.Should().Be("F");
        score.OverallScore.Should().BeApproximately(0, 0.01);
    }

    [Fact]
    public void Calculate_SetsScoreDate_ToToday()
    {
        var score = EnvironmentalScore.Calculate(Guid.NewGuid(), 80, 80, 80, 80);
        score.ScoreDate.Should().Be(DateOnly.FromDateTime(DateTime.UtcNow));
    }
}
