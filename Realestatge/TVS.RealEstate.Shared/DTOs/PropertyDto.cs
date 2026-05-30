namespace TVS.RealEstate.Shared.DTOs;

public class PropertyListDto
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Slug { get; set; } = "";
    public PropertyType PropertyType { get; set; }
    public ListingType ListingType { get; set; }
    public decimal Price { get; set; }
    public string PriceLabel { get; set; } = "";
    public decimal AreaSqft { get; set; }
    public BHKType BHKType { get; set; }
    public int Bedrooms { get; set; }
    public int Bathrooms { get; set; }
    public string Locality { get; set; } = "";
    public string City { get; set; } = "";
    public string PrimaryImage { get; set; } = "";
    public bool IsFeatured { get; set; }
    public bool IsVerified { get; set; }
    public DateTime PostedOn { get; set; }
    public string AgentName { get; set; } = "";
    public string AgentPhone { get; set; } = "";
}

public class PropertyDetailDto : PropertyListDto
{
    public string Description { get; set; } = "";
    public string Address { get; set; } = "";
    public string Pincode { get; set; } = "";
    public FurnishingType FurnishingType { get; set; }
    public int Floor { get; set; }
    public int TotalFloors { get; set; }
    public int CarParking { get; set; }
    public bool HasGym { get; set; }
    public bool HasSwimmingPool { get; set; }
    public bool HasLift { get; set; }
    public bool HasSecurity { get; set; }
    public bool HasPowerBackup { get; set; }
    public bool HasGarden { get; set; }
    public bool HasPlayground { get; set; }
    public bool HasClubhouse { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public List<string> Images { get; set; } = new();
    public List<string> Amenities { get; set; } = new();
    public string AgentProfilePhoto { get; set; } = "";
    public string AgentAgency { get; set; } = "";
    public int AgentExperience { get; set; }
    public List<PropertyListDto> SimilarProperties { get; set; } = new();
}

public class PropertySearchDto
{
    public string? City { get; set; }
    public string? Locality { get; set; }
    public string? Keyword { get; set; }
    public ListingType? ListingType { get; set; }
    public PropertyType? PropertyType { get; set; }
    public BHKType? BHKType { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public decimal? MinArea { get; set; }
    public decimal? MaxArea { get; set; }
    public FurnishingType? FurnishingType { get; set; }
    public bool? HasParking { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 12;
    public string SortBy { get; set; } = "newest";
}

public class PropertyPagedResult
{
    public List<PropertyListDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
}

public class CreatePropertyDto
{
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public PropertyType PropertyType { get; set; }
    public ListingType ListingType { get; set; }
    public decimal Price { get; set; }
    public decimal AreaSqft { get; set; }
    public BHKType BHKType { get; set; }
    public int Bedrooms { get; set; }
    public int Bathrooms { get; set; }
    public string Address { get; set; } = "";
    public string Locality { get; set; } = "";
    public string City { get; set; } = "";
    public string Pincode { get; set; } = "";
    public FurnishingType FurnishingType { get; set; }
    public int Floor { get; set; }
    public int TotalFloors { get; set; }
    public int CarParking { get; set; }
    public bool HasGym { get; set; }
    public bool HasSwimmingPool { get; set; }
    public bool HasLift { get; set; }
    public bool HasSecurity { get; set; }
    public bool HasPowerBackup { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public int AgentId { get; set; }
}
