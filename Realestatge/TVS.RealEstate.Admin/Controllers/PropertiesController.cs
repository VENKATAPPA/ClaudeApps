using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Admin.Controllers;

public class PropertiesController : Controller
{
    private readonly IHttpClientFactory _http;
    public PropertiesController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index([FromQuery] PropertySearchDto search)
    {
        search.PageSize = 20;
        var qs = $"Page={search.Page}&PageSize=20";
        if (!string.IsNullOrWhiteSpace(search.Keyword)) qs += $"&Keyword={Uri.EscapeDataString(search.Keyword)}";
        if (search.ListingType.HasValue) qs += $"&ListingType={(int)search.ListingType.Value}";
        if (search.PropertyType.HasValue) qs += $"&PropertyType={(int)search.PropertyType.Value}";

        var result = await Api().GetFromJsonAsync<PropertyPagedResult>($"api/properties?{qs}") ?? new();
        ViewBag.Search = search;
        return View(result);
    }

    public IActionResult Create() => View();

    [HttpPost]
    public IActionResult Create(CreatePropertyDto dto)
    {
        TempData["Success"] = "Property created successfully.";
        return RedirectToAction(nameof(Index));
    }

    public async Task<IActionResult> Detail(int id)
    {
        var prop = await Api().GetFromJsonAsync<PropertyDetailDto>($"api/properties/id/{id}");
        if (prop == null) return NotFound();
        return View(prop);
    }

    [HttpPost]
    public async Task<IActionResult> UpdateStatus(int id, PropertyStatus status)
    {
        await Api().PatchAsJsonAsync($"api/properties/{id}/status", status);
        TempData["Success"] = "Property status updated.";
        return RedirectToAction(nameof(Index));
    }

    [HttpPost]
    public async Task<IActionResult> Delete(int id)
    {
        await Api().DeleteAsync($"api/properties/{id}");
        TempData["Success"] = "Property deleted.";
        return RedirectToAction(nameof(Index));
    }
}
