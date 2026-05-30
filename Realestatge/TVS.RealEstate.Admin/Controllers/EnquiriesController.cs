using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Admin.Controllers;

public class EnquiriesController : Controller
{
    private readonly IHttpClientFactory _http;
    public EnquiriesController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index([FromQuery] EnquiryStatus? status)
    {
        var qs = status.HasValue ? $"?status={(int)status.Value}" : "";
        var list = await Api().GetFromJsonAsync<List<EnquiryDto>>($"api/enquiries{qs}") ?? new();
        ViewBag.Status = status;
        ViewBag.NewCount = list.Count(e => e.Status == EnquiryStatus.New);
        ViewBag.NewEnquiryCount = ViewBag.NewCount;
        return View(list);
    }

    [HttpPost]
    public async Task<IActionResult> UpdateStatus(int id, EnquiryStatus status, string? notes)
    {
        var qs = $"?status={(int)status}" + (notes != null ? $"&notes={Uri.EscapeDataString(notes)}" : "");
        await Api().PatchAsync($"api/enquiries/{id}/status{qs}", null);
        TempData["Success"] = "Enquiry status updated.";
        return RedirectToAction(nameof(Index));
    }
}
