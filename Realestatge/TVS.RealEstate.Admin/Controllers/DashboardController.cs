using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Admin.Controllers;

public class DashboardController : Controller
{
    private readonly IHttpClientFactory _http;
    public DashboardController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index()
    {
        try
        {
            var stats = await Api().GetFromJsonAsync<DashboardStatsDto>("api/dashboard/stats") ?? new();
            ViewBag.NewEnquiryCount = stats.NewEnquiries;
            return View(stats);
        }
        catch
        {
            return View(new DashboardStatsDto());
        }
    }
}
