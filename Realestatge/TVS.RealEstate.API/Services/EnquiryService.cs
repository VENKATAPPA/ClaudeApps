using Microsoft.EntityFrameworkCore;
using TVS.RealEstate.API.Models;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Services;

public class EnquiryService
{
    private readonly AppDbContext _db;
    public EnquiryService(AppDbContext db) => _db = db;

    public async Task<EnquiryDto> CreateAsync(CreateEnquiryDto dto, int? userId = null)
    {
        var property = await _db.Properties.Include(p => p.Agent).FirstOrDefaultAsync(p => p.Id == dto.PropertyId)
            ?? throw new KeyNotFoundException("Property not found");

        var enquiry = new Enquiry
        {
            PropertyId = dto.PropertyId,
            UserId = userId,
            AgentId = property.AgentId,
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Message = dto.Message,
            Status = EnquiryStatus.New
        };
        _db.Enquiries.Add(enquiry);
        await _db.SaveChangesAsync();
        return MapDto(enquiry, property.Title, property.Agent?.User?.Name ?? "TVS Agent");
    }

    public async Task<List<EnquiryDto>> GetAllAsync(EnquiryStatus? status = null)
    {
        var q = _db.Enquiries
            .Include(e => e.Property)
            .Include(e => e.Agent).ThenInclude(a => a!.User)
            .AsQueryable();
        if (status.HasValue) q = q.Where(e => e.Status == status.Value);
        var list = await q.OrderByDescending(e => e.CreatedAt).ToListAsync();
        return list.Select(e => MapDto(e, e.Property.Title, e.Agent?.User?.Name ?? "")).ToList();
    }

    public async Task<bool> UpdateStatusAsync(int id, EnquiryStatus status, string? notes = null)
    {
        var e = await _db.Enquiries.FindAsync(id);
        if (e == null) return false;
        e.Status = status;
        if (notes != null) e.Notes = notes;
        e.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }

    private static EnquiryDto MapDto(Enquiry e, string propertyTitle, string agentName) => new()
    {
        Id = e.Id, PropertyId = e.PropertyId, PropertyTitle = propertyTitle,
        Name = e.Name, Email = e.Email, Phone = e.Phone, Message = e.Message ?? "",
        Status = e.Status, CreatedAt = e.CreatedAt, AgentName = agentName
    };
}
