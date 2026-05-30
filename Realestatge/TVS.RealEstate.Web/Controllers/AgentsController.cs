using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Web.Controllers;

public class AgentsController : Controller
{
    private readonly IHttpClientFactory _http;
    public AgentsController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index()
    {
        var agents = await Api().GetFromJsonAsync<List<AgentDto>>("api/agents") ?? new();
        return View(agents);
    }

    public async Task<IActionResult> Detail(int id)
    {
        var agent = await Api().GetFromJsonAsync<AgentDto>($"api/agents/{id}");
        if (agent == null) return NotFound();
        return View(agent);
    }
}
