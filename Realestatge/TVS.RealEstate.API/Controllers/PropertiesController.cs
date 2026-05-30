using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TVS.RealEstate.API.Services;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PropertiesController : ControllerBase
{
    private readonly PropertyService _service;
    public PropertiesController(PropertyService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] PropertySearchDto search)
        => Ok(await _service.SearchAsync(search));

    [HttpGet("featured")]
    public async Task<IActionResult> Featured([FromQuery] int count = 8)
        => Ok(await _service.GetFeaturedAsync(count));

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetBySlug(string slug)
    {
        var prop = await _service.GetBySlugAsync(slug);
        return prop == null ? NotFound() : Ok(prop);
    }

    [HttpGet("id/{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var prop = await _service.GetByIdAsync(id);
        return prop == null ? NotFound() : Ok(prop);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CreatePropertyDto dto)
    {
        var userId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
        var property = await _service.CreateAsync(dto, userId);
        return CreatedAtAction(nameof(GetById), new { id = property.Id }, property);
    }

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Admin,Agent")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] PropertyStatus status)
    {
        var ok = await _service.UpdateStatusAsync(id, status);
        return ok ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await _service.DeleteAsync(id);
        return ok ? NoContent() : NotFound();
    }
}
