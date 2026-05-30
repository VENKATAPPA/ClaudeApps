# Architecture Overview — SmartCity Road & Environmental Monitoring

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CITIZEN TOUCHPOINTS                        │
│  Mobile App (React Native)  │  Public Portal (React 18)            │
│  • Scanning screen          │  • Live Map (Leaflet)                │
│  • Offline queue            │  • Analytics dashboard               │
│  • Push notifications       │  • Report submission                 │
└──────────────┬──────────────┴──────────────┬────────────────────────┘
               │  REST + WebSocket (SignalR)  │
               ▼                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        AZURE API GATEWAY / NGINX INGRESS            │
│           api.smartcity.gov  │  portal.smartcity.gov               │
│           admin.smartcity.gov│  TLS via cert-manager               │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
               ┌───────────────┼───────────────┐
               ▼               ▼               ▼
     ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
     │ SmartCity.API│  │SmartCity.AI  │  │ Admin Portal │
     │ ASP.NET 8    │  │ FastAPI/ONNX │  │ React 18     │
     │ SignalR Hub  │  │ YOLOv8 infer │  │              │
     └──────┬───────┘  └──────┬───────┘  └──────────────┘
            │                 │
     ┌──────▼─────────────────▼──────────────────────────┐
     │                 AZURE SERVICES                      │
     │  SQL Server  │  Blob Storage  │  Service Bus       │
     │  Redis       │  Key Vault     │  App Insights      │
     │  Azure Maps  │  Notification  │  Log Analytics     │
     └────────────────────────────────────────────────────┘
```

## Layer Breakdown

### Domain Layer (`SmartCity.Domain`)
Pure C# — no framework dependencies. Contains:
- **Entities**: `RoadIssue`, `GarbageReport`, `TreeDetection`, `User`, `EnvironmentalScore`, `MediaFile`, `Notification`, `AuditLog`
- **Value Objects**: `GpsLocation` (Haversine distance, radius check)
- **Enums**: Issue types (14), severities (4), statuses (5), roles (4)

### Application Layer (`SmartCity.Application`)
Use-case orchestration. Contains:
- **Service interfaces**: `IIssueManagementService`, `IAuthService`, `IAIDetectionService`, `IMediaService`, `INotificationService`, `IGeocodingService`, `IAnalyticsService`, `IReportExportService`
- **Repository interfaces**: Defined here, implemented in Infrastructure
- **DTOs**: Request/response records for all API operations
- **Business logic**: Duplicate detection, geocoding enrichment, hub broadcasts

### Infrastructure Layer (`SmartCity.Infrastructure`)
External-system adapters:
- **Repositories**: Dapper + SQL Server, dynamic WHERE building, `geography::Point().STDistance()` for spatial queries
- **Azure**: Blob Storage (upload/SAS/thumbnail), Service Bus (alerts), Key Vault (secrets)
- **AI**: HTTP client calling FastAPI `/api/detect` endpoint
- **Auth**: HMAC-SHA256 JWT, 64-byte refresh tokens, BCrypt password verification

### API Layer (`SmartCity.API`)
ASP.NET Core 8 host:
- **Controllers**: `IssuesController`, `AuthController`, `AnalyticsController`
- **SignalR Hub**: `MonitoringHub` with ward-based groups
- **Middleware**: `ExceptionHandlingMiddleware`, `RequestLoggingMiddleware`
- **Configuration**: Rate limiting (100/min API, 10/15min auth), health checks, App Insights

## AI Detection Pipeline

```
Mobile Camera Frame (1fps)
       │
       ▼
Frame Quality Check (brightness + Laplacian blur variance)
       │ pass
       ▼
Similarity Check (correlation vs prev frame, skip if >0.95 similar)
       │ pass
       ▼
YOLOv8 ONNX Inference (letterbox to 640×640, batch NMS)
       │
       ▼
14-class detection → Severity classification
       │
       ├── Online:  POST /api/ai/detect → API → DB + SignalR
       └── Offline: AsyncStorage queue → sync on reconnect
```

## Offline-First Mobile Architecture

```
Device detects road issue
       │
       ├── Online ──► POST to API → success
       │
       └── Offline ─► enqueue to AsyncStorage FIFO
                         │
                    NetInfo fires 'online' event
                         │
                    syncPending thunk: dequeue all → batch POST
                         │
                    Remove successfully synced items
```

## Real-Time Event Flow (SignalR)

```
New AI detection submitted
       │
       ▼
IssueManagementService.SubmitAIDetectionAsync()
       │
       ├── Saves to SQL Server
       ├── Uploads media to Blob Storage
       ├── Geocodes with Azure Maps
       │
       └── MonitoringHub.BroadcastIssueCreatedAsync(issue)
                 │
                 ├── Group: "Ward-{wardId}"  → ward officials
                 ├── Group: "Admins"         → all admin users
                 └── All connections         → dashboard counters
```

## Database Schema

| Table | Purpose |
|---|---|
| `Users` | Auth, roles, device tokens, contribution scores |
| `GPSLocations` | Shared GPS with computed `geography` column + spatial index |
| `RoadIssues` | Issues with FK to GPS, media, assignment |
| `GarbageReports` | Garbage with recurrence tracking |
| `TreeDetections` | Trees with health score (0–100) |
| `MediaFiles` | Blob URLs, processing status, thumbnails |
| `EnvironmentalScores` | Weighted scores per ward |
| `MunicipalZones` | Ward lookup |
| `Notifications` | Push/email sent flags, read tracking |
| `AuditLogs` | Security audit trail |

## Security Architecture

- **Authentication**: JWT Bearer (HS256, 60min expiry) + rotating refresh tokens (7d)
- **Authorization**: Role-based (`[Authorize(Roles = "...")]`) on all write endpoints
- **Rate Limiting**: Fixed-window: 100/min per IP for API, 10/15min for auth endpoints
- **Secrets**: Azure Key Vault referenced from `appsettings.json` via `{keyvault-uri}` placeholder
- **Container security**: Non-root user (uid 1001), dropped Linux capabilities
- **Transport**: TLS enforced via NGINX ingress `ssl-redirect: true` + cert-manager Let's Encrypt
- **Scanning**: Trivy filesystem scan in CI/CD, SARIF uploaded to GitHub Security tab
