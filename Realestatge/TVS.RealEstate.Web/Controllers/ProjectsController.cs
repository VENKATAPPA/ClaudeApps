using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Web.Controllers;

public class ProjectsController : Controller
{
    private readonly IHttpClientFactory _http;
    public ProjectsController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index()
    {
        var projects = await Api().GetFromJsonAsync<List<ProjectDto>>("api/projects") ?? new();
        return View(projects);
    }

    public async Task<IActionResult> Detail(string slug)
    {
        var project = await Api().GetFromJsonAsync<ProjectDto>($"api/projects/{slug}");
        if (project == null) return NotFound();
        return View(project);
    }
}
