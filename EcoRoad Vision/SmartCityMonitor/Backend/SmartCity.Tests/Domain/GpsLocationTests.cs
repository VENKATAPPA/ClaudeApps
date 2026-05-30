using FluentAssertions;
using SmartCity.Domain.ValueObjects;
using Xunit;

namespace SmartCity.Tests.Domain;

public class GpsLocationTests
{
    [Theory]
    [InlineData(12.9716, 77.5946)]
    [InlineData(-33.8688, 151.2093)]
    [InlineData(0, 0)]
    public void Create_ValidCoordinates_Succeeds(double lat, double lon)
    {
        var gps = GpsLocation.Create(lat, lon);
        gps.Latitude.Should().Be(lat);
        gps.Longitude.Should().Be(lon);
    }

    [Theory]
    [InlineData(91, 0)]
    [InlineData(-91, 0)]
    [InlineData(0, 181)]
    [InlineData(0, -181)]
    public void Create_InvalidCoordinates_Throws(double lat, double lon)
    {
        var act = () => GpsLocation.Create(lat, lon);
        act.Should().Throw<ArgumentException>();
    }

    [Fact]
    public void DistanceTo_SamePoint_IsZero()
    {
        var a = GpsLocation.Create(12.9716, 77.5946);
        var b = GpsLocation.Create(12.9716, 77.5946);

        a.DistanceTo(b).Should().BeApproximately(0, 0.001);
    }

    [Fact]
    public void DistanceTo_KnownPoints_MatchesExpected()
    {
        // Bangalore (12.9716, 77.5946) to Mysore (12.2958, 76.6394) ≈ 140 km
        var bangalore = GpsLocation.Create(12.9716, 77.5946);
        var mysore    = GpsLocation.Create(12.2958, 76.6394);

        var dist = bangalore.DistanceTo(mysore);
        dist.Should().BeInRange(135, 145);
    }

    [Fact]
    public void IsWithinRadius_InsideRadius_ReturnsTrue()
    {
        var center = GpsLocation.Create(12.9716, 77.5946);
        var nearby = GpsLocation.Create(12.9720, 77.5950);

        center.IsWithinRadius(nearby, radiusKm: 1).Should().BeTrue();
    }

    [Fact]
    public void IsWithinRadius_OutsideRadius_ReturnsFalse()
    {
        var bangalore = GpsLocation.Create(12.9716, 77.5946);
        var mysore    = GpsLocation.Create(12.2958, 76.6394);

        bangalore.IsWithinRadius(mysore, radiusKm: 10).Should().BeFalse();
    }
}
