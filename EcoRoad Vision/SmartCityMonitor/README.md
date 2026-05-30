# EcoRoad Vision — Smart Road & Environmental Monitoring Ecosystem

An enterprise-grade AI-powered platform that helps governments, municipalities, NGOs, and citizens identify and monitor road damages, garbage locations, trees, environmental problems, and public infrastructure issues using AI-powered mobile scanning, GIS mapping, real-time analytics, and Azure cloud infrastructure.

---

## Architecture Overview

```
SmartCityMonitor/
├── MobileApp/           → React Native Rider App (iOS & Android)
├── PublicPortal/        → React.js Public Website
├── AdminPortal/         → React.js Admin Dashboard
├── Backend/
│   ├── SmartCity.API/            → ASP.NET Core 8 Web API
│   ├── SmartCity.Application/    → CQRS Commands/Queries/DTOs
│   ├── SmartCity.Domain/         → Entities, Enums, ValueObjects
│   ├── SmartCity.Infrastructure/ → Repositories, Azure Services
│   ├── SmartCity.Shared/         → Common utilities
│   └── SmartCity.AI/             → Python YOLOv8 AI Service
├── Database/
│   ├── SmartCity.DbUp/           → DbUp migration runner
│   └── Scripts/                  → Versioned SQL scripts
├── Infrastructure/
│   ├── Terraform/                → Azure infrastructure as code
│   ├── Bicep/                    → Bicep templates
│   ├── ARMTemplates/             → ARM templates
│   └── Kubernetes/               → AKS manifests
├── DevOps/
│   ├── GitHubActions/            → CI/CD workflows
│   ├── AzurePipelines/           → Azure DevOps pipelines
│   ├── Docker/                   → Dockerfiles
│   ├── HelmCharts/               → Helm charts
│   └── DeploymentScripts/        → One-click deploy scripts
└── Docs/                         → Architecture & API docs
```

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native, Vision Camera, React Native Maps |
| Frontend | React.js 18, TypeScript, TailwindCSS, Redux Toolkit |
| Backend | ASP.NET Core 8, Clean Architecture, SignalR, Dapper |
| Database | SQL Server 2022, DbUp migrations |
| AI/ML | Python 3.11, YOLOv8, OpenCV, ONNX Runtime, FastAPI |
| Cloud | Microsoft Azure (AKS, App Service, Blob, Maps, Service Bus) |
| DevOps | GitHub Actions, Docker, Kubernetes, Terraform, Helm |

---

## Detected Issues (AI)

| Category | Issue Types |
|----------|------------|
| Road Damage | Potholes, Cracks, Broken Roads, Waterlogging, Flooded Roads |
| Environment | Garbage Piles, Illegal Dumping, Construction Debris, Dead Animals |
| Trees | Fallen Trees, Tree Counting, Species Detection |
| Infrastructure | Open Manholes, Broken Streetlights, Traffic Sign Damage |

---

## Quick Start

### Prerequisites
- .NET 8 SDK
- Node.js 20+
- Python 3.11+
- Docker Desktop
- Azure CLI
- Terraform 1.7+

### One-Click Local Development
```bash
# Linux/Mac
chmod +x DevOps/DeploymentScripts/deploy.sh
./DevOps/DeploymentScripts/deploy.sh --env local

# Windows PowerShell
.\DevOps\DeploymentScripts\deploy.ps1 -Env local
```

### Manual Setup
```bash
# 1. Start infrastructure
docker-compose up -d

# 2. Run database migrations
cd Database/SmartCity.DbUp
dotnet run

# 3. Start backend API
cd Backend/SmartCity.API
dotnet run

# 4. Start AI service
cd Backend/SmartCity.AI
pip install -r requirements.txt
uvicorn api.main:app --reload

# 5. Start public portal
cd PublicPortal
npm install && npm start

# 6. Start admin portal
cd AdminPortal
npm install && npm start
```

---

## Environments

| Environment | Backend URL | Portal URL |
|-------------|-------------|------------|
| Local | http://localhost:5000 | http://localhost:3000 |
| Development | https://api-dev.smartcity.azure.com | https://dev.smartcity.azure.com |
| Staging | https://api-staging.smartcity.azure.com | https://staging.smartcity.azure.com |
| Production | https://api.smartcity.azure.com | https://smartcity.azure.com |

---

## Key Features

- **AI Road Scanning** — Continuous camera scanning with YOLOv8 object detection
- **Live GIS Maps** — Azure Maps integration with heatmaps and clustering
- **Real-time Alerts** — SignalR + Firebase push notifications
- **Offline Mode** — Mobile sync queue for areas without connectivity
- **Environmental Scoring** — Per-ward cleanliness and road quality scores
- **Municipality Workflows** — Issue assignment, SLA tracking, escalation
- **Contributor Rewards** — Gamification for citizen participation
- **Predictive Analytics** — ML-based road maintenance prediction

---

## License
MIT License — Built for Smart City Innovation
