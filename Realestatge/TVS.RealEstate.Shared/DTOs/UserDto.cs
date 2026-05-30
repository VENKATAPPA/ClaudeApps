namespace TVS.RealEstate.Shared.DTOs;

public class UserDto
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public UserRole Role { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsActive { get; set; }
}

public class RegisterDto
{
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Password { get; set; } = "";
}

public class LoginDto
{
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}

public class AuthResultDto
{
    public string Token { get; set; } = "";
    public UserDto User { get; set; } = new();
}

public class AgentDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string AgencyName { get; set; } = "";
    public string License { get; set; } = "";
    public int Experience { get; set; }
    public string Bio { get; set; } = "";
    public string ProfilePhoto { get; set; } = "";
    public int TotalListings { get; set; }
    public double Rating { get; set; }
    public string City { get; set; } = "";
    public List<PropertyListDto> Listings { get; set; } = new();
}

public class EnquiryDto
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public string PropertyTitle { get; set; } = "";
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Message { get; set; } = "";
    public EnquiryStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public string AgentName { get; set; } = "";
}

public class CreateEnquiryDto
{
    public int PropertyId { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Message { get; set; } = "";
}

public class TestimonialDto
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Content { get; set; } = "";
    public int Rating { get; set; }
    public string PropertyType { get; set; } = "";
    public string City { get; set; } = "";
    public string Photo { get; set; } = "";
    public DateTime CreatedAt { get; set; }
}

public class ProjectDto
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Slug { get; set; } = "";
    public string Description { get; set; } = "";
    public string Developer { get; set; } = "";
    public string Location { get; set; } = "";
    public string City { get; set; } = "";
    public decimal MinPrice { get; set; }
    public decimal MaxPrice { get; set; }
    public ProjectStatus Status { get; set; }
    public string PrimaryImage { get; set; } = "";
    public List<string> Images { get; set; } = new();
    public string BHKConfig { get; set; } = "";
    public DateTime LaunchDate { get; set; }
    public DateTime? PossessionDate { get; set; }
    public int TotalUnits { get; set; }
    public bool IsReraRegistered { get; set; }
    public string ReraNumber { get; set; } = "";
}

public class DashboardStatsDto
{
    public int TotalProperties { get; set; }
    public int ActiveListings { get; set; }
    public int TotalUsers { get; set; }
    public int TotalAgents { get; set; }
    public int NewEnquiries { get; set; }
    public int TotalEnquiries { get; set; }
    public int PropertiesSold { get; set; }
    public int PropertiesRented { get; set; }
    public List<MonthlyStatDto> MonthlyStats { get; set; } = new();
}

public class MonthlyStatDto
{
    public string Month { get; set; } = "";
    public int Listings { get; set; }
    public int Enquiries { get; set; }
}
