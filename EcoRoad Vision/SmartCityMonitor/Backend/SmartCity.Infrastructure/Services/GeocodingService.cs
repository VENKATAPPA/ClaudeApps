using System.Net.Http.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using SmartCity.Application.Interfaces;

namespace SmartCity.Infrastructure.Services;

public class GeocodingService : IGeocodingService
{
    private readonly HttpClient _http;
    private readonly string? _mapsKey;
    private readonly ILogger<GeocodingService> _logger;

    public GeocodingService(IHttpClientFactory httpFactory, IConfiguration config, ILogger<GeocodingService> logger)
    {
        _http = httpFactory.CreateClient("azuremaps");
        _mapsKey = config["Azure:Maps:SubscriptionKey"];
        _logger = logger;
    }

    public async Task<string?> ReverseGeocodeAsync(double latitude, double longitude)
    {
        if (string.IsNullOrEmpty(_mapsKey))
        {
            _logger.LogDebug("Azure Maps key not configured — skipping reverse geocode");
            return null;
        }

        try
        {
            var url = $"https://atlas.microsoft.com/search/address/reverse/json"
                    + $"?api-version=1.0&subscription-key={_mapsKey}"
                    + $"&query={latitude},{longitude}&language=en-US";

            var response = await _http.GetFromJsonAsync<AzureMapsReverseResponse>(url);

            return response?.Addresses?.FirstOrDefault()?.Address?.FreeformAddress;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Reverse geocoding failed for {Lat},{Lng}", latitude, longitude);
            return null;
        }
    }

    public async Task<string?> GetWardAsync(double latitude, double longitude)
    {
        // Azure Maps doesn't return ward/sub-district by default.
        // This is a placeholder — integrate with a local ward boundary shapefile or
        // a spatial query against MunicipalZones using STContains().
        var address = await ReverseGeocodeAsync(latitude, longitude);
        return address?.Split(',').LastOrDefault()?.Trim();
    }

    // ── Azure Maps response models ────────────────────────────────────────────
    private record AzureMapsReverseResponse(AzureMapsAddress[]? Addresses);
    private record AzureMapsAddress(AzureMapsAddressDetail? Address);
    private record AzureMapsAddressDetail(string? FreeformAddress, string? Municipality, string? CountrySubdivision);
}
