using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TVS.RealEstate.API.Services;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EnquiriesController : ControllerBase
{
    private readonly EnquiryService _service;
    public EnquiriesController(EnquiryService service) => _service = service;

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateEnquiryDto dto)
    {
        try
        {
            int? userId = null;
            var idClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
            if (idClaim != null) userId = int.Parse(idClaim.Value);
            var enquiry = await _service.CreateAsync(dto, userId);
            return Ok(enquiry);
        }
        catch (KeyNotFoundException ex) { return NotFound(new { message = ex.Message }); }
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Agent")]
    public async Task<IActionResult> GetAll([FromQuery] EnquiryStatus? status)
        => Ok(await _service.GetAllAsync(status));

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Admin,Agent")]
    public async Task<IActionResult> UpdateStatus(int id, [FromQuery] EnquiryStatus status, [FromQuery] string? notes)
    {
        var ok = await _service.UpdateStatusAsync(id, status, notes);
        return ok ? NoContent() : NotFound();
    }
}
