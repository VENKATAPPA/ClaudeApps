using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TVS.RealEstate.API.Models;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestimonialsController : ControllerBase
{
    private readonly AppDbContext _db;
    public TestimonialsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Testimonials.Where(t => t.IsActive)
            .OrderByDescending(t => t.Rating).ThenByDescending(t => t.CreatedAt)
            .Select(t => new TestimonialDto
            {
                Id = t.Id, Name = t.Name, Content = t.Content, Rating = t.Rating,
                PropertyType = t.PropertyType ?? "", City = t.City ?? "",
                Photo = t.Photo ?? "", CreatedAt = t.CreatedAt
            }).ToListAsync();
        return Ok(list);
    }
}
