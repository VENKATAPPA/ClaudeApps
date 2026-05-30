using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using NyayaVerse.IdentityService.Domain.Entities;

namespace NyayaVerse.IdentityService.Infrastructure.Data;

public class IdentityDbContext(DbContextOptions<IdentityDbContext> options)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.HasDefaultSchema("identity");

        builder.Entity<ApplicationUser>(u =>
        {
            u.ToTable("Users");
            u.Property(x => x.FirstName).HasMaxLength(100).IsRequired();
            u.Property(x => x.LastName).HasMaxLength(100).IsRequired();
            u.Property(x => x.PreferredLanguage).HasMaxLength(10).HasDefaultValue("en");
            u.Property(x => x.BarCouncilNumber).HasMaxLength(50);
            u.Property(x => x.JudgeDesignation).HasMaxLength(200);
            u.HasMany(x => x.RefreshTokens).WithOne(r => r.User).HasForeignKey(r => r.UserId);
        });

        builder.Entity<RefreshToken>(r =>
        {
            r.ToTable("RefreshTokens");
            r.HasKey(x => x.Id);
            r.Property(x => x.Token).HasMaxLength(512).IsRequired();
            r.HasIndex(x => x.Token).IsUnique();
        });

        builder.Entity<IdentityRole<Guid>>().ToTable("Roles");
        builder.Entity<IdentityUserRole<Guid>>().ToTable("UserRoles");
        builder.Entity<IdentityUserClaim<Guid>>().ToTable("UserClaims");
        builder.Entity<IdentityUserLogin<Guid>>().ToTable("UserLogins");
        builder.Entity<IdentityRoleClaim<Guid>>().ToTable("RoleClaims");
        builder.Entity<IdentityUserToken<Guid>>().ToTable("UserTokens");

        // Seed default roles
        var roles = new[]
        {
            new IdentityRole<Guid> { Id = Guid.Parse("00000000-0000-0000-0000-000000000001"), Name = "Citizen", NormalizedName = "CITIZEN" },
            new IdentityRole<Guid> { Id = Guid.Parse("00000000-0000-0000-0000-000000000002"), Name = "Lawyer", NormalizedName = "LAWYER" },
            new IdentityRole<Guid> { Id = Guid.Parse("00000000-0000-0000-0000-000000000003"), Name = "Judge", NormalizedName = "JUDGE" },
            new IdentityRole<Guid> { Id = Guid.Parse("00000000-0000-0000-0000-000000000004"), Name = "GovernmentOfficial", NormalizedName = "GOVERNMENTOFFICIAL" },
            new IdentityRole<Guid> { Id = Guid.Parse("00000000-0000-0000-0000-000000000005"), Name = "LegalResearcher", NormalizedName = "LEGALRESEARCHER" },
            new IdentityRole<Guid> { Id = Guid.Parse("00000000-0000-0000-0000-000000000006"), Name = "SystemAdmin", NormalizedName = "SYSTEMADMIN" },
        };
        builder.Entity<IdentityRole<Guid>>().HasData(roles);
    }
}
