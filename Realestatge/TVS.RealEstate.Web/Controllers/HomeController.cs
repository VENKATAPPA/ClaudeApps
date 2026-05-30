using System.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared.DTOs;
using TVS.RealEstate.Web.Models;

namespace TVS.RealEstate.Web.Controllers;

public class HomeController : Controller
{
    private readonly IHttpClientFactory _http;

    public HomeController(IHttpClientFactory http) => _http = http;

    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index()
    {
        try
        {
            var featured = await Api().GetFromJsonAsync<List<PropertyListDto>>("api/properties/featured?count=8") ?? new();
            var testimonials = await Api().GetFromJsonAsync<List<TestimonialDto>>("api/testimonials") ?? new();
            var projects = await Api().GetFromJsonAsync<List<ProjectDto>>("api/projects") ?? new();
            ViewBag.Featured = featured;
            ViewBag.Testimonials = testimonials.Take(6).ToList();
            ViewBag.Projects = projects.Take(3).ToList();
        }
        catch
        {
            ViewBag.Featured = new List<PropertyListDto>();
            ViewBag.Testimonials = new List<TestimonialDto>();
            ViewBag.Projects = new List<ProjectDto>();
        }
        return View();
    }

    public IActionResult About() => View();

    public IActionResult Contact() => View();

    [HttpPost]
    public IActionResult ContactPost(string name, string email, string phone, string message)
    {
        TempData["Success"] = "Thank you! We'll get back to you shortly.";
        return RedirectToAction(nameof(Contact));
    }

    public IActionResult EMICalculator() => View();

    public IActionResult Privacy() => View();

    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    public IActionResult Error() =>
        View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
}
