using TVS.RealEstate.Shared;

namespace TVS.RealEstate.API.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public UserRole Role { get; set; } = UserRole.User;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public Agent? Agent { get; set; }
    public ICollection<Property> PostedProperties { get; set; } = new List<Property>();
    public ICollection<Enquiry> Enquiries { get; set; } = new List<Enquiry>();
}

public class Agent
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public string AgencyName { get; set; } = "";
    public string? License { get; set; }
    public int Experience { get; set; }
    public string? Bio { get; set; }
    public string? ProfilePhoto { get; set; }
    public string? City { get; set; }
    public double Rating { get; set; }
    public bool IsVerified { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Property> Properties { get; set; } = new List<Property>();
    public ICollection<Enquiry> Enquiries { get; set; } = new List<Enquiry>();
}

public class City
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string State { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public ICollection<Locality> Localities { get; set; } = new List<Locality>();
}

public class Locality
{
    public int Id { get; set; }
    public int CityId { get; set; }
    public City City { get; set; } = null!;
    public string Name { get; set; } = "";
    public string? Pincode { get; set; }
}

public class Property
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Slug { get; set; } = "";
    public string? Description { get; set; }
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
    public string? Pincode { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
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
    public bool IsFeatured { get; set; }
    public bool IsVerified { get; set; }
    public PropertyStatus Status { get; set; }
    public int? AgentId { get; set; }
    public Agent? Agent { get; set; }
    public int? PostedById { get; set; }
    public User? PostedBy { get; set; }
    public int ViewCount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<PropertyImage> Images { get; set; } = new List<PropertyImage>();
    public ICollection<Enquiry> Enquiries { get; set; } = new List<Enquiry>();
}

public class PropertyImage
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public Property Property { get; set; } = null!;
    public string ImageUrl { get; set; } = "";
    public bool IsPrimary { get; set; }
    public int SortOrder { get; set; }
}

public class Enquiry
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public Property Property { get; set; } = null!;
    public int? UserId { get; set; }
    public User? User { get; set; }
    public int? AgentId { get; set; }
    public Agent? Agent { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string? Message { get; set; }
    public EnquiryStatus Status { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Project
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Slug { get; set; } = "";
    public string? Description { get; set; }
    public string Developer { get; set; } = "";
    public string Location { get; set; } = "";
    public string City { get; set; } = "";
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
    public string? BHKConfig { get; set; }
    public ProjectStatus Status { get; set; }
    public int TotalUnits { get; set; }
    public bool IsReraRegistered { get; set; }
    public string? ReraNumber { get; set; }
    public DateTime? LaunchDate { get; set; }
    public DateTime? PossessionDate { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<ProjectImage> Images { get; set; } = new List<ProjectImage>();
}

public class ProjectImage
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;
    public string ImageUrl { get; set; } = "";
    public bool IsPrimary { get; set; }
}

public class Testimonial
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Content { get; set; } = "";
    public int Rating { get; set; }
    public string? PropertyType { get; set; }
    public string? City { get; set; }
    public string? Photo { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class BlogPost
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Slug { get; set; } = "";
    public string Content { get; set; } = "";
    public string? Excerpt { get; set; }
    public string? CoverImage { get; set; }
    public string? Category { get; set; }
    public string? Tags { get; set; }
    public int? AuthorId { get; set; }
    public User? Author { get; set; }
    public bool IsPublished { get; set; }
    public DateTime? PublishedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
