# Development Guide — SmartCity Road & Environmental Monitoring

## Project Structure

```
SmartCityMonitor/
├── Backend/
│   ├── SmartCity.Domain/          # Entities, value objects, enums (no framework deps)
│   ├── SmartCity.Application/     # Use-case services, interfaces, DTOs
│   ├── SmartCity.Infrastructure/  # Dapper repos, Azure adapters, JWT, AI client
│   ├── SmartCity.API/             # ASP.NET Core 8 host, controllers, hubs, middleware
│   ├── SmartCity.Tests/           # xUnit + Moq unit tests
│   └── SmartCity.AI/              # Python FastAPI + YOLOv8 AI service
├── Database/
│   └── SmartCity.DbUp/            # DbUp migration runner
│       └── Scripts/
│           ├── Tables/            # DDL scripts (001–007)
│           ├── StoredProcedures/  # sp_GetDashboardSummary
│           ├── Views/             # vw_IssueHeatmap, vw_WardSummary etc.
│           ├── Indexes/           # Performance index scripts
│           └── SeedData/          # Demo users and zones
├── PublicPortal/                  # React 18 citizen-facing portal
├── AdminPortal/                   # React 18 municipal admin dashboard
├── MobileApp/                     # React Native 0.75 citizen scanning app
├── Infrastructure/
│   ├── Terraform/                 # AKS, ACR, SQL, Storage, Service Bus, Key Vault
│   ├── Bicep/                     # Equivalent Bicep IaC
│   └── Kubernetes/manifests/      # Namespace, deployments, ingress YAMLs
├── DevOps/
│   ├── Docker/                    # Dockerfile.api, .portal, .dbup + nginx.conf
│   ├── HelmCharts/smartcity/      # Helm chart with values.yaml and templates
│   ├── GitHubActions/             # ci-cd.yml (7-job pipeline)
│   ├── AzurePipelines/            # azure-pipelines.yml (equivalent)
│   └── DeploymentScripts/         # deploy.ps1 / deploy.sh one-click scripts
├── Docs/                          # Architecture, API reference, deployment, this file
├── SmartCity.sln                  # Visual Studio solution
└── docker-compose.yml             # Local full-stack development
```

---

## Backend Development (.NET)

### Running locally

```bash
# From repo root
dotnet restore SmartCity.sln
dotnet build SmartCity.sln -c Debug

# Start API
dotnet run --project Backend/SmartCity.API
```

API will start at `http://localhost:5000`. Swagger UI: `http://localhost:5000/swagger`

### Running tests

```bash
dotnet test Backend/SmartCity.Tests -v normal --collect:"XPlat Code Coverage"
```

### Adding a new entity

1. Create entity in `SmartCity.Domain/Entities/` extending `BaseEntity`
2. Add DDL migration script in `Database/SmartCity.DbUp/Scripts/Tables/`
3. Add repository interface to `SmartCity.Application/Interfaces/IRepositories.cs`
4. Implement repository in `SmartCity.Infrastructure/Repositories/`
5. Register in `SmartCity.Infrastructure/DependencyInjection.cs`
6. Add DTOs in `SmartCity.Application/DTOs/`
7. Add service method and expose via controller

### Adding a new API endpoint

1. Add method to relevant Application service interface (`IServices.cs`)
2. Implement in `SmartCity.Application/Services/`
3. Add action method to existing or new controller in `SmartCity.API/Controllers/`
4. Update `Docs/API_REFERENCE.md`

### Database migrations

Scripts in `Database/SmartCity.DbUp/Scripts/` run in alphabetical order by folder, then filename.
Add new scripts with the next sequential number prefix. **Never modify existing scripts** — add new ones.

```
Tables/001_ ... 007_   → already created
Tables/008_NewTable.sql → add here
```

---

## AI Service Development (Python)

### Running locally

```bash
cd Backend/SmartCity.AI
pip install -r requirements.txt

# Download/place ONNX model
mkdir -p models
# Copy yolov8.onnx to models/

uvicorn api.main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

### Running tests

```bash
cd Backend/SmartCity.AI
python -m pytest tests/ -v --tb=short
```

### Adding a new detection class

1. Retrain YOLOv8 model with new class
2. Export to ONNX: `model.export(format='onnx')`
3. Add class to `CLASSES` list in `detection/yolo_detector.py`
4. Add base severity in `detection/severity_classifier.py`'s `BASE_SEVERITY` dict
5. Add enum value to `Backend/SmartCity.Domain/Enums/IssueEnums.cs`
6. Update `Backend/SmartCity.Infrastructure/Services/AIDetectionService.cs` class map

---

## Frontend Development (React)

### Running locally

```bash
# Public Portal
cd PublicPortal
npm install
npm run dev     # http://localhost:3000

# Admin Portal
cd AdminPortal
npm install
npm run dev     # http://localhost:3001
```

Both portals proxy `/api` and `/hubs` to `http://localhost:5000` (set in `vite.config.ts`).

### Adding a new page (PublicPortal)

1. Create `PublicPortal/src/pages/NewPage.tsx`
2. Add route in `PublicPortal/src/App.tsx`
3. Add nav link in `PublicPortal/src/components/Layout.tsx`

### Adding a new page (AdminPortal)

1. Create `AdminPortal/src/pages/NewPage.tsx`
2. Add route in `AdminPortal/src/App.tsx`
3. Add nav item in `AdminPortal/src/components/AdminLayout.tsx`

### Redux state

Both portals use Redux Toolkit. Add a new slice in `src/store/`:

```ts
// src/store/mySlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
```

Register it in `src/store/index.ts`.

---

## Mobile App Development (React Native)

### Running locally

```bash
cd MobileApp
npm install

# Android emulator
npm run android

# iOS simulator (Mac only)
npm run ios
```

The app connects to `10.0.2.2:5000` (Android emulator) or `localhost:5000` (iOS simulator).
Change `API_URL` in `.env` or `apiService.ts` for a physical device.

### Adding a new screen

1. Create `MobileApp/src/screens/NewScreen.tsx`
2. Import and add to the appropriate navigator in `MobileApp/src/navigation/AppNavigator.tsx`

### Offline queue

Detections that fail to upload are stored in `AsyncStorage` via `offlineQueue.ts`.
The `syncPending` thunk in `scanSlice.ts` flushes the queue on reconnect.
The `NetInfo` listener in `ScanningScreen.tsx` triggers sync automatically.

---

## Coding Conventions

### C# (.NET)

- Clean Architecture layers: Domain → Application → Infrastructure → API
- Entities use static factory methods (`Create()`, `CreateFromAI()`)
- Repositories accept/return domain entities, not raw SQL types
- `async`/`await` throughout — no `.Result` or `.Wait()`
- JWT claims use `ClaimTypes.NameIdentifier` for user ID

### TypeScript (React)

- Functional components only, hooks for state
- Redux Toolkit for all server state (no Context for remote data)
- Axios interceptors handle JWT refresh transparently
- Tailwind for all styling — no inline styles
- `type` over `interface` for DTOs; `interface` for component props

### Python (AI Service)

- FastAPI with typed Pydantic models for all request/response
- ONNX Runtime preferred; ultralytics as fallback
- All functions typed with `-> type` annotations
- `pytest` for all tests; mock YOLO model in conftest

---

## Environment Variables Reference

| Variable | Used By | Description |
|---|---|---|
| `ConnectionStrings__DefaultConnection` | API, DbUp | SQL Server connection string |
| `Jwt__SecretKey` | API | HMAC-SHA256 signing key (min 32 chars) |
| `Jwt__Issuer` / `Jwt__Audience` | API | JWT issuer/audience validation |
| `Azure__Storage__ConnectionString` | API | Blob Storage connection string |
| `Azure__ServiceBus__ConnectionString` | API | Service Bus connection string |
| `Azure__Maps__SubscriptionKey` | API | Azure Maps geocoding key |
| `Firebase__ServerKey` | API | FCM push notification key |
| `AI__ServiceUrl` | API | Python AI service base URL |
| `Redis__ConnectionString` | API | Redis for SignalR backplane |
| `MODEL_PATH` | AI | Path to ONNX model directory |
| `VITE_API_URL` | Portals | Backend API base URL (build-time) |
| `ACR_NAME` | CI/CD, deploy scripts | Azure Container Registry name |
| `AKS_CLUSTER_NAME` | CI/CD, deploy scripts | AKS cluster name |
| `AZURE_RESOURCE_GROUP` | CI/CD, deploy scripts | Azure resource group |

Copy `.env.example` to `.env.local` (local dev) or `.env.staging` / `.env.production`.

---

## Git Workflow

```
main         → deploys to staging automatically
release/*    → deploys to production (blue/green)
develop      → integration branch
feature/*    → feature branches, PR to develop
hotfix/*     → PR directly to main for critical fixes
```

Branch naming: `feature/ISSUE-123-short-description`

Commit convention: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`

---

## Troubleshooting

### API won't start
- Check `appsettings.json` or `.env` — `ConnectionStrings__DefaultConnection` must be set
- Ensure SQL Server is running: `docker compose up sqlserver -d`
- Run migrations first: `docker compose run dbup`

### AI service won't load model
- Place `yolov8.onnx` in `Backend/SmartCity.AI/models/`
- Or set `MODEL_PATH` env var to the correct directory
- Without a model file, the service falls back to `ultralytics` auto-download

### SignalR connection refused
- Ensure Redis is running: `docker compose up redis -d`
- Check `Redis__ConnectionString` is correct in API config
- CORS must include the portal origins in `Program.cs`

### Mobile app can't reach API
- Android emulator: use `10.0.2.2` not `localhost`
- Physical device: use your machine's LAN IP (e.g., `192.168.1.x`)
- Update `BASE_URL` in `MobileApp/src/services/apiService.ts`

### Helm deploy fails
- Run `helm lint DevOps/HelmCharts/smartcity` to check template syntax
- Check `kubectl get events -n smartcity` for k8s-level errors
- Verify ACR image exists: `az acr repository show-tags --name $ACR_NAME --repository smartcity-api`
