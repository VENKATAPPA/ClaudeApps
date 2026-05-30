namespace SmartCity.Domain.ValueObjects;

public class GpsLocation
{
    public double Latitude { get; private set; }
    public double Longitude { get; private set; }
    public double? Altitude { get; private set; }
    public double? AccuracyMeters { get; private set; }

    private GpsLocation() { }

    public GpsLocation(double latitude, double longitude,
        double? altitude = null, double? accuracy = null)
    {
        if (latitude < -90 || latitude > 90)
            throw new ArgumentOutOfRangeException(nameof(latitude), "Latitude must be between -90 and 90.");
        if (longitude < -180 || longitude > 180)
            throw new ArgumentOutOfRangeException(nameof(longitude), "Longitude must be between -180 and 180.");

        Latitude = latitude;
        Longitude = longitude;
        Altitude = altitude;
        AccuracyMeters = accuracy;
    }

    public double DistanceTo(GpsLocation other)
    {
        const double R = 6371000;
        var lat1 = Latitude * Math.PI / 180;
        var lat2 = other.Latitude * Math.PI / 180;
        var dLat = (other.Latitude - Latitude) * Math.PI / 180;
        var dLon = (other.Longitude - Longitude) * Math.PI / 180;
        var a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(lat1) * Math.Cos(lat2) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        return R * 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
    }

    public bool IsWithinRadius(GpsLocation center, double radiusMeters)
        => DistanceTo(center) <= radiusMeters;

    public override string ToString() => $"{Latitude},{Longitude}";

    public override bool Equals(object? obj) =>
        obj is GpsLocation other &&
        Math.Abs(Latitude - other.Latitude) < 0.000001 &&
        Math.Abs(Longitude - other.Longitude) < 0.000001;

    public override int GetHashCode() => HashCode.Combine(
        Math.Round(Latitude, 6), Math.Round(Longitude, 6));
}
