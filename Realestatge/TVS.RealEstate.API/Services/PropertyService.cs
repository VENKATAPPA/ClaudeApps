using Microsoft.EntityFrameworkCore;
using TVS.RealEstate.API.Models;
using TVS.RealEstate.Shared;
using TVS.RealEstate.Shared.DTOs;

namespace TVS.RealEstate.API.Services;

public class PropertyService
{
    private readonly AppDbContext _db;

    public PropertyService(AppDbContext db) => _db = db;

    public async Task<PropertyPagedResult> SearchAsync(PropertySearchDto search)
    {
        var q = _db.Properties
            .Include(p => p.Images)
            .Include(p => p.Agent).ThenInclude(a => a!.User)
            .Where(p => p.Status == PropertyStatus.Active)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search.City))
            q = q.Where(p => p.City == search.City);
        if (!string.IsNullOrWhiteSpace(search.Locality))
            q = q.Where(p => p.Locality.Contains(search.Locality));
        if (!string.IsNullOrWhiteSpace(search.Keyword))
            q = q.Where(p => p.Title.Contains(search.Keyword) || (p.Description != null && p.Description.Contains(search.Keyword)));
        if (search.ListingType.HasValue)
            q = q.Where(p => p.ListingType == search.ListingType.Value);
        if (search.PropertyType.HasValue)
            q = q.Where(p => p.PropertyType == search.PropertyType.Value);
        if (search.BHKType.HasValue)
            q = q.Where(p => p.BHKType == search.BHKType.Value);
        if (search.MinPrice.HasValue)
            q = q.Where(p => p.Price >= search.MinPrice.Value);
        if (search.MaxPrice.HasValue)
            q = q.Where(p => p.Price <= search.MaxPrice.Value);
        if (search.MinArea.HasValue)
            q = q.Where(p => p.AreaSqft >= search.MinArea.Value);
        if (search.MaxArea.HasValue)
            q = q.Where(p => p.AreaSqft <= search.MaxArea.Value);
        if (search.FurnishingType.HasValue)
            q = q.Where(p => p.FurnishingType == search.FurnishingType.Value);

        q = search.SortBy switch
        {
            "price_asc" => q.OrderBy(p => p.Price),
            "price_desc" => q.OrderByDescending(p => p.Price),
            "area_asc" => q.OrderBy(p => p.AreaSqft),
            "popular" => q.OrderByDescending(p => p.ViewCount),
            _ => q.OrderByDescending(p => p.IsFeatured).ThenByDescending(p => p.CreatedAt)
        };

        var total = await q.CountAsync();
        var items = await q
            .Skip((search.Page - 1) * search.PageSize)
            .Take(search.PageSize)
            .Select(p => MapToList(p))
            .ToListAsync();

        return new PropertyPagedResult { Items = items, TotalCount = total, Page = search.Page, PageSize = search.PageSize };
    }

    public async Task<PropertyDetailDto?> GetBySlugAsync(string slug)
    {
        var p = await _db.Properties
            .Include(p => p.Images)
            .Include(p => p.Agent).ThenInclude(a => a!.User)
            .FirstOrDefaultAsync(p => p.Slug == slug && p.Status == PropertyStatus.Active);

        if (p == null) return null;

        p.ViewCount++;
        await _db.SaveChangesAsync();

        var dto = new PropertyDetailDto
        {
            Id = p.Id,
            Title = p.Title,
            Slug = p.Slug,
            Description = p.Description ?? "",
            PropertyType = p.PropertyType,
            ListingType = p.ListingType,
            Price = p.Price,
            PriceLabel = FormatPrice(p.Price, p.ListingType),
            AreaSqft = p.AreaSqft,
            BHKType = p.BHKType,
            Bedrooms = p.Bedrooms,
            Bathrooms = p.Bathrooms,
            Address = p.Address,
            Locality = p.Locality,
            City = p.City,
            Pincode = p.Pincode ?? "",
            FurnishingType = p.FurnishingType,
            Floor = p.Floor,
            TotalFloors = p.TotalFloors,
            CarParking = p.CarParking,
            HasGym = p.HasGym,
            HasSwimmingPool = p.HasSwimmingPool,
            HasLift = p.HasLift,
            HasSecurity = p.HasSecurity,
            HasPowerBackup = p.HasPowerBackup,
            HasGarden = p.HasGarden,
            HasPlayground = p.HasPlayground,
            HasClubhouse = p.HasClubhouse,
            Latitude = p.Latitude ?? 0,
            Longitude = p.Longitude ?? 0,
            IsFeatured = p.IsFeatured,
            IsVerified = p.IsVerified,
            PostedOn = p.CreatedAt,
            Images = p.Images.OrderBy(i => i.SortOrder).Select(i => i.ImageUrl).ToList(),
            PrimaryImage = p.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl ?? p.Images.FirstOrDefault()?.ImageUrl ?? "",
            Amenities = BuildAmenities(p)
        };

        if (p.Agent != null)
        {
            dto.AgentName = p.Agent.User?.Name ?? "";
            dto.AgentPhone = p.Agent.User?.Phone ?? "";
            dto.AgentProfilePhoto = p.Agent.ProfilePhoto ?? "";
            dto.AgentAgency = p.Agent.AgencyName;
            dto.AgentExperience = p.Agent.Experience;
        }

        dto.SimilarProperties = await _db.Properties
            .Include(x => x.Images)
            .Where(x => x.Id != p.Id && x.City == p.City && x.ListingType == p.ListingType && x.Status == PropertyStatus.Active)
            .OrderByDescending(x => x.IsFeatured)
            .Take(4)
            .Select(x => MapToList(x))
            .ToListAsync();

        return dto;
    }

    public async Task<PropertyDetailDto?> GetByIdAsync(int id)
    {
        var p = await _db.Properties
            .Include(p => p.Images)
            .Include(p => p.Agent).ThenInclude(a => a!.User)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (p == null) return null;
        return await GetBySlugAsync(p.Slug);
    }

    public async Task<List<PropertyListDto>> GetFeaturedAsync(int count = 8)
    {
        return await _db.Properties
            .Include(p => p.Images)
            .Include(p => p.Agent).ThenInclude(a => a!.User)
            .Where(p => p.IsFeatured && p.Status == PropertyStatus.Active)
            .OrderByDescending(p => p.CreatedAt)
            .Take(count)
            .Select(p => MapToList(p))
            .ToListAsync();
    }

    public async Task<Property> CreateAsync(CreatePropertyDto dto, int postedById)
    {
        var property = new Property
        {
            Title = dto.Title,
            Slug = GenerateSlug(dto.Title),
            Description = dto.Description,
            PropertyType = dto.PropertyType,
            ListingType = dto.ListingType,
            Price = dto.Price,
            AreaSqft = dto.AreaSqft,
            BHKType = dto.BHKType,
            Bedrooms = dto.Bedrooms,
            Bathrooms = dto.Bathrooms,
            Address = dto.Address,
            Locality = dto.Locality,
            City = dto.City,
            Pincode = dto.Pincode,
            FurnishingType = dto.FurnishingType,
            Floor = dto.Floor,
            TotalFloors = dto.TotalFloors,
            CarParking = dto.CarParking,
            HasGym = dto.HasGym,
            HasSwimmingPool = dto.HasSwimmingPool,
            HasLift = dto.HasLift,
            HasSecurity = dto.HasSecurity,
            HasPowerBackup = dto.HasPowerBackup,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude,
            AgentId = dto.AgentId > 0 ? dto.AgentId : null,
            PostedById = postedById
        };

        _db.Properties.Add(property);
        await _db.SaveChangesAsync();
        return property;
    }

    public async Task<bool> UpdateStatusAsync(int id, PropertyStatus status)
    {
        var prop = await _db.Properties.FindAsync(id);
        if (prop == null) return false;
        prop.Status = status;
        prop.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var prop = await _db.Properties.FindAsync(id);
        if (prop == null) return false;
        _db.Properties.Remove(prop);
        await _db.SaveChangesAsync();
        return true;
    }

    private static PropertyListDto MapToList(Property p) => new()
    {
        Id = p.Id,
        Title = p.Title,
        Slug = p.Slug,
        PropertyType = p.PropertyType,
        ListingType = p.ListingType,
        Price = p.Price,
        PriceLabel = FormatPrice(p.Price, p.ListingType),
        AreaSqft = p.AreaSqft,
        BHKType = p.BHKType,
        Bedrooms = p.Bedrooms,
        Bathrooms = p.Bathrooms,
        Locality = p.Locality,
        City = p.City,
        PrimaryImage = p.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl ?? p.Images.FirstOrDefault()?.ImageUrl ?? "",
        IsFeatured = p.IsFeatured,
        IsVerified = p.IsVerified,
        PostedOn = p.CreatedAt,
        AgentName = p.Agent?.User?.Name ?? "TVS Real Estate",
        AgentPhone = p.Agent?.User?.Phone ?? "+917829107669"
    };

    private static string FormatPrice(decimal price, ListingType type)
    {
        if (type == ListingType.Rent || type == ListingType.PG)
            return $"₹{price:N0}/month";
        if (price >= 10000000) return $"₹{price / 10000000:0.##} Cr";
        if (price >= 100000) return $"₹{price / 100000:0.##} L";
        return $"₹{price:N0}";
    }

    private static List<string> BuildAmenities(Property p)
    {
        var list = new List<string>();
        if (p.HasGym) list.Add("Gym");
        if (p.HasSwimmingPool) list.Add("Swimming Pool");
        if (p.HasLift) list.Add("Lift");
        if (p.HasSecurity) list.Add("Security");
        if (p.HasPowerBackup) list.Add("Power Backup");
        if (p.HasGarden) list.Add("Garden");
        if (p.HasPlayground) list.Add("Playground");
        if (p.HasClubhouse) list.Add("Clubhouse");
        if (p.CarParking > 0) list.Add($"{p.CarParking} Car Parking");
        return list;
    }

    private static string GenerateSlug(string title)
    {
        var slug = title.ToLower()
            .Replace(" ", "-")
            .Replace(",", "")
            .Replace(".", "")
            .Replace("'", "")
            .Replace("(", "")
            .Replace(")", "");
        return slug + "-" + Guid.NewGuid().ToString("N")[..6];
    }
}
