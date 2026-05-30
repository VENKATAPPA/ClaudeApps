# NyayaOne AI — CLAUDE.md

India-first AI-powered Legal Intelligence, eDiscovery, Investigation, Compliance,
and Digital Evidence Management Platform.

---

## Repository layout

```
NyayaOne/
├── apps/
│   ├── web/                        # Next.js 15 frontend (pnpm workspace)
│   └── mobile/                     # React Native mobile app
├── services/
│   ├── api-gateway/src/            # YARP reverse proxy + auth middleware
│   ├── identity-service/src/       # JWT + MFA + Azure AD B2C OIDC
│   ├── case-service/src/           # Case management domain (MediatR/CQRS)
│   ├── evidence-service/src/       # Digital evidence + chain-of-custody
│   ├── investigation-service/src/  # Graph intelligence (Neo4j)
│   ├── compliance-service/src/     # DPDP/SEBI/RBI/AML frameworks
│   ├── notification-service/src/   # SignalR hub + Service Bus consumer
│   └── ediscovery-worker/src/      # Background OCR/AI pipeline worker
├── ai-services/
│   ├── rag-service/                # Python FastAPI: LangChain RAG, GPT-4o
│   └── ocr-service/                # Python FastAPI: Tesseract + vision models
├── infrastructure/
│   ├── docker/docker-compose.yml   # Full local dev stack
│   ├── kubernetes/                 # K8s manifests (namespace, services, KEDA)
│   ├── terraform/                  # Azure AKS, ACR, PostgreSQL, Service Bus
│   └── helm/                       # Helm chart for all services
├── devops/
│   ├── github-actions/             # CI/CD with Blue-Green deploy
│   └── azure-pipelines/            # Azure DevOps YAML pipeline
├── NyayaOne.sln                    # .NET solution (all 8 services)
└── CLAUDE.md                       # This file
```

---

## Service port map

| Service              | Port  | Protocol          |
|----------------------|-------|-------------------|
| api-gateway          | 8080  | HTTP              |
| identity-service     | 8081  | HTTP              |
| case-service         | 8082  | HTTP              |
| evidence-service     | 8083  | HTTP              |
| investigation-service| 8084  | HTTP              |
| compliance-service   | 8085  | HTTP              |
| notification-service | 8086  | HTTP + WebSocket  |
| ediscovery-worker    | —     | Background worker |
| rag-service          | 8001  | HTTP (Python)     |
| ocr-service          | 8002  | HTTP (Python)     |

---

## Development quick-start

```bash
# Start full local stack (PostgreSQL, Redis, Neo4j, Elasticsearch, Service Bus emulator)
docker compose -f infrastructure/docker/docker-compose.yml up -d

# Run a single .NET service
cd services/evidence-service/src
dotnet run

# Run the Next.js frontend
cd apps/web
pnpm dev          # Turborepo caches unchanged packages automatically

# Run AI services
cd ai-services/rag-service
uvicorn main:app --reload --port 8001
```

Dev JWT config is in every `appsettings.Development.json`. Secret is
`dev-secret-at-least-64-characters-long-for-hmac-sha256-signing-key!!`.
Issuer is `https://localhost:8081`.

---

## Architecture patterns used in every .NET service

### Multi-tenancy
Every request carries a `tenant_id` JWT claim. `SecurityMiddleware` in the
API Gateway enforces it before routing. Each PostgreSQL repository executes
`SET app.current_tenant_id = '{tenantId}'` before any query so Row Level
Security policies filter data automatically.

### CQRS / MediatR
Commands and queries are `record` types implementing `IRequest<T>`. Handlers
are in `Application/<Domain>/Commands/` or `Queries/`. Register via:
```csharp
builder.Services.AddMediatR(cfg =>
    cfg.RegisterServicesFromAssembly(typeof(SomeHandler).Assembly));
```

### Domain events
Aggregate roots expose a protected `_domainEvents` list. Handlers publish
events to Azure Service Bus after `SaveChangesAsync`. Never call the event bus
inside the domain entity.

### EF Core / PostgreSQL
`DbContext` is in `Program.cs` for simpler services or a dedicated file for
larger ones. All connection strings come from `ConnectionStrings__Postgres`
(double-underscore = colon in config hierarchy). Migrations live in
`src/Migrations/` (generate with `dotnet ef migrations add`).

---

## Evidence service specifics

File path: `services/evidence-service/src/`

- Max upload: 500 MB (`[RequestSizeLimit(500 * 1024 * 1024)]`)
- Triple-hash on single-pass stream: SHA-256 + MD5 + SHA-512 via
  `TransformBlock` chaining in `Sha256HashingService`
- Duplicate detection: query by `sha256Hash` before storing
- Blockchain anchor: stores Azure Service Bus `TxId` on `Evidence.BlockchainTxId`
- Download: returns a 1-hour Azure Blob SAS URL, not the raw stream

---

## Investigation service specifics

File path: `services/investigation-service/src/`

- Neo4j Driver v5 (`Neo4j.Driver`) registered as `IAsyncDisposable` singleton
- Node labels map to subject type: `Subject`, `Organization`, `FinancialAccount`, `Device`
- Graph analysis in `Neo4jGraphService`:
  - Fraud network: 1–3 hop traversal from nodes with `riskScore >= 70`
  - Money flow: `TRANSFERRED` relationship paths to offshore/flagged accounts
  - Community detection: `CALL gds.louvain.stream(...)` — requires Neo4j GDS plugin
- After adding a subject, async risk scoring fires via `IAiAnalysisService.ScoreSubjectRiskAsync`

---

## Compliance service specifics

File path: `services/compliance-service/src/`

- `IControlLibrary` (singleton) holds all 29 controls across 4 frameworks:
  - DPDP Act 2023 — 12 controls
  - SEBI CSCRF — 6 controls
  - RBI IT Framework — 5 controls
  - AML/PMLA — 6 controls
- Scoring is weighted: Critical=5, High=3, Medium=2, Low=1, Info=0.5
- `RunAutomatedAssessmentCommand` iterates all controls and calls `IAutomatedCheckService`
- 4 automated checks implemented: DPDP-11.1, DPDP-7.1, AML-3.1, SEBI-CS-6.1

---

## Notification service specifics

File path: `services/notification-service/src/`

- SignalR hub at `/hubs/notifications` backed by Azure SignalR Service
- Tenant group: `tenant:{tenantId}` — auto-joined on hub connect
- Case group: `case:{tenantId}:{caseId}` — joined via `SubscribeToCase(caseId)`
- JWT auth via query string `?access_token=<token>` (WebSocket can't set headers)
- `ServiceBusConsumer` listens to 4 topics:
  `case-events`, `evidence-analysis`, `ai-insights`, `compliance-events`
- `EvidenceTamperingDetectedEvent` is CRITICAL — broadcast to all tenant users

---

## eDiscovery worker specifics

File path: `services/ediscovery-worker/src/`

- No HTTP port — pure background `IHostedService`
- 4-step pipeline per message: OCR → AI classify → Elasticsearch index → PG update
- Dead-lettered after 3 delivery failures
- Scales via **KEDA**: 1→20 pods, 1 replica per 10 Service Bus messages,
  15 s polling, 60 s cooldown
- Elasticsearch index: `nyayaone-documents-{tenantId}`

---

## Frontend (Next.js)

File path: `apps/web/src/`

**Key files:**
- `store/index.ts` — Zustand stores (auth, UI, notifications, cases, eDiscovery, copilot)
- `lib/api.ts` — Axios client with JWT interceptor and token refresh
- `hooks/useNotifications.ts` — SignalR connection, auto-reconnect, case subscriptions
- `components/providers.tsx` — QueryClientProvider + `NotificationsInit` (activates SignalR)
- `types/index.ts` — All shared TypeScript types

**SignalR usage:**
```tsx
import { useNotifications } from "@/hooks/useNotifications";

function CaseDetail({ caseId }: { caseId: string }) {
  const { subscribeToCase, unsubscribeFromCase } = useNotifications();

  useEffect(() => {
    subscribeToCase(caseId);
    return () => unsubscribeFromCase(caseId);
  }, [caseId]);
}
```

---

## Infrastructure

### Kubernetes
Namespace: `nyayaone`. All manifests in `infrastructure/kubernetes/services/`.
Secrets come from `secretKeyRef` — never hardcoded in manifests.
Every deployment has:
- `readOnlyRootFilesystem: true` + `/tmp` emptyDir volume
- `runAsNonRoot: true`, `drop: [ALL]` capabilities
- Workload Identity (`azure.workload.identity/use: "true"`)
- Topology spread constraints for zone/node HA

### KEDA (eDiscovery worker)
`ScaledObject` in `ediscovery-worker.yaml`. Trigger type: `azure-servicebus`.
Connection string from `nyayaone-servicebus-secret`.

### Terraform
Entry: `infrastructure/terraform/main.tf`.
Resources: AKS cluster, ACR, Azure PostgreSQL Flexible Server, Service Bus,
Key Vault, Storage Account, Redis Cache, Azure SignalR Service.

---

## CI/CD

### GitHub Actions (`devops/github-actions/`)
- `ci.yml` — lint + test on every PR
- `cd-staging.yml` — build → push ACR → Helm upgrade (develop branch)
- `cd-production.yml` — Blue-Green deploy (main branch):
  1. Deploy green slot
  2. Smoke test green
  3. Flip traffic
  4. Monitor 5 min
  5. Auto-rollback if health checks fail

### Azure DevOps (`devops/azure-pipelines/azure-pipelines.yml`)
Same 4-stage pipeline: Quality → Build → DeployStaging → DeployProduction.
Trivy + Semgrep + OWASP dependency scan in Quality stage.

---

## Adding a new .NET microservice

1. `mkdir services/my-service/src && cd services/my-service/src`
2. `dotnet new webapi -n NyayaOne.MyService --no-openapi`
3. Copy a `.csproj` from an existing service and adjust package refs
4. Copy `appsettings.json` / `appsettings.Development.json` templates
5. Implement Domain → Application → Infrastructure layers
6. Add to `NyayaOne.sln`: `dotnet sln add services/my-service/src/NyayaOne.MyService.csproj`
7. Add service entry to `infrastructure/docker/docker-compose.yml`
8. Add K8s manifest to `infrastructure/kubernetes/services/`
9. Add image to the build matrix in both CI/CD pipelines

---

## Security notes

- No static credentials anywhere. Production secrets live in Azure Key Vault
  and are injected via Workload Identity.
- `appsettings.json` ships with empty strings for all secrets.
  `appsettings.Development.json` has dev-only values — never commit prod values.
- SQL parameters only — never string-interpolate user input into queries.
  Exception: `SET app.current_tenant_id` uses a validated JWT claim, not raw input.
- Rate limiting on every service via `AddRateLimiter` (sliding window).
- CORS in `notification-service` is restricted to `app.nyayaone.ai` in production.
