using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TVS.RealEstate.API.Models;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AgentsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AgentsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var agents = await _db.Agents
            .Include(a => a.User)
            .Include(a => a.Properties).ThenInclude(p => p.Images)
            .Where(a => a.User.IsActive)
            .Select(a => new AgentDto
            {
                Id = a.Id, UserId = a.UserId, Name = a.User.Name, Email = a.User.Email,
                Phone = a.User.Phone, AgencyName = a.AgencyName, License = a.License ?? "",
                Experience = a.Experience, Bio = a.Bio ?? "", ProfilePhoto = a.ProfilePhoto ?? "",
                Rating = a.Rating, City = a.City ?? "", TotalListings = a.Properties.Count(p => p.Status == TVS.RealEstate.Shared.PropertyStatus.Active)
            })
            .ToListAsync();
        return Ok(agents);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
    {
        var a = await _db.Agents.Include(a => a.User)
            .Include(a => a.Properties).ThenInclude(p => p.Images)
            .FirstOrDefaultAsync(a => a.Id == id);
        if (a == null) return NotFound();
        return Ok(new AgentDto
        {
            Id = a.Id, UserId = a.UserId, Name = a.User.Name, Email = a.User.Email,
            Phone = a.User.Phone, AgencyName = a.AgencyName, License = a.License ?? "",
            Experience = a.Experience, Bio = a.Bio ?? "", ProfilePhoto = a.ProfilePhoto ?? "",
            Rating = a.Rating, City = a.City ?? "", TotalListings = a.Properties.Count
        });
    }
}
