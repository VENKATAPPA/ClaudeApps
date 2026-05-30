using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.Admin.Controllers;

public class UsersController : Controller
{
    private readonly IHttpClientFactory _http;
    public UsersController(IHttpClientFactory http) => _http = http;
    private HttpClient Api() => _http.CreateClient("API");

    public async Task<IActionResult> Index()
    {
        // In a full implementation this would call an API endpoint for users
        // Returning mock data for now
        var users = new List<UserDto>
        {
            new() { Id = 1, Name = "TVS Admin", Email = "admin@tvsrealestate.com", Phone = "+917829107669", Role = TVS.RealEstate.Shared.UserRole.Admin, CreatedAt = DateTime.Now.AddYears(-2), IsActive = true },
            new() { Id = 2, Name = "Ravi Kumar", Email = "ravi@tvsrealestate.com", Phone = "+919876543210", Role = TVS.RealEstate.Shared.UserRole.Agent, CreatedAt = DateTime.Now.AddYears(-1), IsActive = true },
            new() { Id = 3, Name = "Sunita Sharma", Email = "sunita@tvsrealestate.com", Phone = "+919876543211", Role = TVS.RealEstate.Shared.UserRole.Agent, CreatedAt = DateTime.Now.AddMonths(-10), IsActive = true },
        };
        return View(users);
    }
}
