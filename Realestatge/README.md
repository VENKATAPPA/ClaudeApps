# TVS Real Estate Consultants - Web Application

**"Your Smile, Our Life" — ನಿಮ್ಮ ನಗು, ನಮ್ಮ ಜೀವನ**

A full-featured real estate portal similar to 99acres.com, built with TVS Real Estate branding (black & gold theme).

---

## Projects

| Project | Type | Port | Description |
|---------|------|------|-------------|
| `TVS.RealEstate.API` | ASP.NET Core Web API | 7001 | REST API with Swagger UI |
| `TVS.RealEstate.Web` | ASP.NET Core MVC | 7002 | Public-facing website |
| `TVS.RealEstate.Admin` | ASP.NET Core MVC | 7003 | Admin management portal |
| `TVS.RealEstate.Database` | Console App (DbUp) | — | Database migrator |
| `TVS.RealEstate.Shared` | Class Library | — | Shared DTOs & enums |

---

## Quick Start

### 1. Prerequisites
- .NET 8 SDK
- SQL Server (LocalDB works fine: `(localdb)\mssqllocaldb`)

### 2. Run Database Migrations

```bash
cd TVS.RealEstate.Database
dotnet run
```

This creates the `TVSRealEstate` database and seeds all mock data.

### 3. Start the API

```bash
cd TVS.RealEstate.API
dotnet run
# Swagger UI: https://localhost:7001/swagger
```

### 4. Start the Public Website

```bash
cd TVS.RealEstate.Web
dotnet run
# Open: https://localhost:7002
```

### 5. Start the Admin Portal

```bash
cd TVS.RealEstate.Admin
dotnet run
# Open: https://localhost:7003
```

---

## Connection String

All projects default to:
```
Server=(localdb)\mssqllocaldb;Database=TVSRealEstate;Trusted_Connection=True
```

Change in each project's `appsettings.json` for SQL Server.

---

## Pages (Public Website)

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Hero search, featured properties, services, stats, projects, testimonials |
| Buy | `/Properties/Buy` | Residential properties for sale with filters |
| Rent | `/Properties/Rent` | Rental properties with filters |
| Commercial | `/Properties/Commercial` | Commercial spaces |
| Agricultural | `/Properties/Agricultural` | Agricultural lands |
| Plots | `/Properties/Plots` | Plots & land |
| Property Detail | `/Properties/Detail/{slug}` | Full property page with enquiry form |
| New Projects | `/Projects` | Featured developer projects |
| Agents | `/Agents` | Meet our expert consultants |
| EMI Calculator | `/Home/EMICalculator` | Home loan EMI calculator |
| About Us | `/Home/About` | Company story & team |
| Contact | `/Home/Contact` | Contact form & office details |
| Post Property | `/Properties/PostProperty` | Free property listing form |

## Admin Portal Pages

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/` | Stats, charts, quick actions |
| Properties | `/Properties` | List, search, filter, delete properties |
| Enquiries | `/Enquiries` | CRM: manage customer leads |
| Users | `/Users` | Registered user management |
| Agents | `/Agents` | Agent profiles |
| Testimonials | `/Testimonials` | Client reviews |

---

## Mock Data Included

- **16 Properties**: Residential (buy/rent), Commercial, Agricultural, Land across Bangalore localities
- **4 Agents**: Ravi Kumar, Sunita Sharma, Arjun Reddy, Priya Nair
- **3 Projects**: TVS Skyline Gardens, TVS Green Valley, TVS Business Hub
- **6 Testimonials**: Real client stories
- **4 Sample Enquiries**: Demonstrating CRM workflow
- **15 Localities**: RR Nagar, JP Nagar, Koramangala, Indiranagar, HSR Layout, Electronic City, Whitefield, etc.

---

## Default Admin Login

> Seed data creates an admin user. To log in, update the password hash via BCrypt or implement login in the Auth controller.

- **Email**: `admin@tvsrealestate.com`
- **Password**: `Admin@123` (hashed with BCrypt in seed data)

---

## Brand Details

- **Company**: TVS Real Estate Consultants
- **Theme**: Black `#0a0a0a` + Gold `#c9a227`
- **Phone**: +91 78291 07669 / +91 97392 08026
- **Address**: No 9, 1st Main Road, Sharada Layout, Pattanagere, RR Nagar, Bangalore - 560098
- **Tagline**: "Your Smile, Our Life" / "ನಿಮ್ಮ ನಗು, ನಮ್ಮ ಜೀವನ"

---

## Tech Stack

- **Backend**: ASP.NET Core 8 Web API + EF Core 8 (SQL Server)
- **Frontend**: ASP.NET Core MVC + Bootstrap 5 + Font Awesome 6
- **Database**: MS SQL Server with DbUp migrations
- **Auth**: JWT Bearer (API) | Cookie-ready (Web/Admin)
- **Docs**: Swagger/OpenAPI at `/swagger`
