using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TVS.RealEstate.API.Models;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Agent")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;
    public DashboardController(AppDbContext db) => _db = db;

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var stats = new DashboardStatsDto
        {
            TotalProperties = await _db.Properties.CountAsync(),
            ActiveListings = await _db.Properties.CountAsync(p => p.Status == PropertyStatus.Active),
            TotalUsers = await _db.Users.CountAsync(u => u.Role == UserRole.User),
            TotalAgents = await _db.Agents.CountAsync(),
            NewEnquiries = await _db.Enquiries.CountAsync(e => e.Status == EnquiryStatus.New),
            TotalEnquiries = await _db.Enquiries.CountAsync(),
            PropertiesSold = await _db.Properties.CountAsync(p => p.Status == PropertyStatus.Sold),
            PropertiesRented = await _db.Properties.CountAsync(p => p.Status == PropertyStatus.Rented),
            MonthlyStats = await GetMonthlyStatsAsync()
        };
        return Ok(stats);
    }

    private async Task<List<MonthlyStatDto>> GetMonthlyStatsAsync()
    {
        var sixMonthsAgo = DateTime.UtcNow.AddMonths(-5);
        var listings = await _db.Properties
            .Where(p => p.CreatedAt >= sixMonthsAgo)
            .GroupBy(p => new { p.CreatedAt.Year, p.CreatedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();
        var enquiries = await _db.Enquiries
            .Where(e => e.CreatedAt >= sixMonthsAgo)
            .GroupBy(e => new { e.CreatedAt.Year, e.CreatedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .ToListAsync();

        var result = new List<MonthlyStatDto>();
        for (int i = 5; i >= 0; i--)
        {
            var date = DateTime.UtcNow.AddMonths(-i);
            result.Add(new MonthlyStatDto
            {
                Month = date.ToString("MMM yyyy"),
                Listings = listings.FirstOrDefault(l => l.Year == date.Year && l.Month == date.Month)?.Count ?? 0,
                Enquiries = enquiries.FirstOrDefault(e => e.Year == date.Year && e.Month == date.Month)?.Count ?? 0
            });
        }
        return result;
    }
}
