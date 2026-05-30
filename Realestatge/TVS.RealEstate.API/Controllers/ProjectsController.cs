using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TVS.RealEstate.API.Models;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ProjectsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? city, [FromQuery] TVS.RealEstate.Shared.ProjectStatus? status)
    {
        var q = _db.Projects.Include(p => p.Images).Where(p => p.IsActive).AsQueryable();
        if (!string.IsNullOrWhiteSpace(city)) q = q.Where(p => p.City == city);
        if (status.HasValue) q = q.Where(p => p.Status == status.Value);
        var list = await q.OrderByDescending(p => p.CreatedAt).Select(p => MapDto(p)).ToListAsync();
        return Ok(list);
    }

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var p = await _db.Projects.Include(p => p.Images).FirstOrDefaultAsync(p => p.Slug == slug && p.IsActive);
        return p == null ? NotFound() : Ok(MapDto(p));
    }

    private static ProjectDto MapDto(Project p) => new()
    {
        Id = p.Id, Name = p.Name, Slug = p.Slug, Description = p.Description ?? "",
        Developer = p.Developer, Location = p.Location, City = p.City,
        MinPrice = p.MinPrice, MaxPrice = p.MaxPrice, BHKConfig = p.BHKConfig ?? "",
        Status = p.Status, TotalUnits = p.TotalUnits, IsReraRegistered = p.IsReraRegistered,
        ReraNumber = p.ReraNumber ?? "", LaunchDate = p.LaunchDate ?? DateTime.MinValue,
        PossessionDate = p.PossessionDate,
        PrimaryImage = p.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl ?? p.Images.FirstOrDefault()?.ImageUrl ?? "",
        Images = p.Images.Select(i => i.ImageUrl).ToList()
    };
}
