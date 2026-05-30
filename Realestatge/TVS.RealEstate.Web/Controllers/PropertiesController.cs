using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Web.Controllers;

public class PropertiesController : Controller
{
    private readonly IHttpClientFactory _http;
    public PropertiesController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    private async Task<PropertyPagedResult> SearchProps(PropertySearchDto search)
    {
        var qs = BuildQueryString(search);
        return await Api().GetFromJsonAsync<PropertyPagedResult>($"api/properties?{qs}") ?? new();
    }

    public async Task<IActionResult> Buy(PropertySearchDto search)
    {
        search.ListingType = ListingType.Buy;
        var result = await SearchProps(search);
        ViewBag.Search = search;
        ViewBag.PageTitle = "Buy Properties in Bangalore";
        ViewBag.ListingType = "Buy";
        return View("Listings", result);
    }

    public async Task<IActionResult> Rent(PropertySearchDto search)
    {
        search.ListingType = ListingType.Rent;
        var result = await SearchProps(search);
        ViewBag.Search = search;
        ViewBag.PageTitle = "Rent Properties in Bangalore";
        ViewBag.ListingType = "Rent";
        return View("Listings", result);
    }

    public async Task<IActionResult> Commercial(PropertySearchDto search)
    {
        search.PropertyType = PropertyType.Commercial;
        var result = await SearchProps(search);
        ViewBag.Search = search;
        ViewBag.PageTitle = "Commercial Properties in Bangalore";
        ViewBag.ListingType = "Commercial";
        return View("Listings", result);
    }

    public async Task<IActionResult> Agricultural(PropertySearchDto search)
    {
        search.PropertyType = PropertyType.Agricultural;
        var result = await SearchProps(search);
        ViewBag.Search = search;
        ViewBag.PageTitle = "Agricultural Lands in Bangalore";
        ViewBag.ListingType = "Agricultural";
        return View("Listings", result);
    }

    public async Task<IActionResult> Plots(PropertySearchDto search)
    {
        search.PropertyType = PropertyType.Land;
        var result = await SearchProps(search);
        ViewBag.Search = search;
        ViewBag.PageTitle = "Plots & Land in Bangalore";
        ViewBag.ListingType = "Plots";
        return View("Listings", result);
    }

    public async Task<IActionResult> Search(PropertySearchDto search)
    {
        var result = await SearchProps(search);
        ViewBag.Search = search;
        ViewBag.PageTitle = "Search Results";
        ViewBag.ListingType = "All";
        return View("Listings", result);
    }

    public async Task<IActionResult> Detail(string slug)
    {
        var property = await Api().GetFromJsonAsync<PropertyDetailDto>($"api/properties/{slug}");
        if (property == null) return NotFound();
        return View(property);
    }

    public IActionResult PostProperty() => View();

    private static string BuildQueryString(PropertySearchDto s)
    {
        var parts = new List<string>();
        if (!string.IsNullOrWhiteSpace(s.City)) parts.Add($"City={Uri.EscapeDataString(s.City)}");
        if (!string.IsNullOrWhiteSpace(s.Locality)) parts.Add($"Locality={Uri.EscapeDataString(s.Locality)}");
        if (!string.IsNullOrWhiteSpace(s.Keyword)) parts.Add($"Keyword={Uri.EscapeDataString(s.Keyword)}");
        if (s.ListingType.HasValue) parts.Add($"ListingType={(int)s.ListingType.Value}");
        if (s.PropertyType.HasValue) parts.Add($"PropertyType={(int)s.PropertyType.Value}");
        if (s.BHKType.HasValue) parts.Add($"BHKType={(int)s.BHKType.Value}");
        if (s.MinPrice.HasValue) parts.Add($"MinPrice={s.MinPrice.Value}");
        if (s.MaxPrice.HasValue) parts.Add($"MaxPrice={s.MaxPrice.Value}");
        parts.Add($"Page={s.Page}");
        parts.Add($"PageSize={s.PageSize}");
        parts.Add($"SortBy={s.SortBy}");
        return string.Join("&", parts);
    }
}
