using Microsoft.EntityFrameworkCore;

namespace TVS.RealEstate.API.Models;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Agent> Agents => Set<Agent>();
    public DbSet<City> Cities => Set<City>();
    public DbSet<Locality> Localities => Set<Locality>();
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<PropertyImage> PropertyImages => Set<PropertyImage>();
    public DbSet<Enquiry> Enquiries => Set<Enquiry>();
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<ProjectImage> ProjectImages => Set<ProjectImage>();
    public DbSet<Testimonial> Testimonials => Set<Testimonial>();
    public DbSet<BlogPost> BlogPosts => Set<BlogPost>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Property>().Property(p => p.Price).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<Property>().Property(p => p.AreaSqft).HasColumnType("decimal(10,2)");
        modelBuilder.Entity<Project>().Property(p => p.MinPrice).HasColumnType("decimal(18,2)");
        modelBuilder.Entity<Project>().Property(p => p.MaxPrice).HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Property>()
            .HasOne(p => p.Agent)
            .WithMany(a => a.Properties)
            .HasForeignKey(p => p.AgentId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Property>()
            .HasOne(p => p.PostedBy)
            .WithMany(u => u.PostedProperties)
            .HasForeignKey(p => p.PostedById)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Enquiry>()
            .HasOne(e => e.Property)
            .WithMany(p => p.Enquiries)
            .HasForeignKey(e => e.PropertyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Enquiry>()
            .HasOne(e => e.User)
            .WithMany(u => u.Enquiries)
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Enquiry>()
            .HasOne(e => e.Agent)
            .WithMany(a => a.Enquiries)
            .HasForeignKey(e => e.AgentId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Agent>()
            .HasOne(a => a.User)
            .WithOne(u => u.Agent)
            .HasForeignKey<Agent>(a => a.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
