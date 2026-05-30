using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Admin.Controllers;

public class TestimonialsController : Controller
{
    private readonly IHttpClientFactory _http;
    public TestimonialsController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index()
    {
        var list = await Api().GetFromJsonAsync<List<TestimonialDto>>("api/testimonials") ?? new();
        return View(list);
    }
}
