# NyayaOne AI — India's Premier Legal Intelligence Platform

> **An enterprise-grade, AI-powered Legal Intelligence, eDiscovery, Investigation, Compliance, and Digital Evidence Management Platform built for India's legal ecosystem.**

---

## Platform Overview

NyayaOne AI is a full-stack, multi-tenant SaaS platform that brings enterprise-grade legal technology — inspired by RelativityOne, Palantir Gotham, and Microsoft Security Copilot — to Indian law firms, government agencies, police departments, and corporate legal teams.

### Core Modules

| Module | Description |
|--------|-------------|
| **eDiscovery Engine** | AI-powered document review, predictive coding, privilege detection, Bates numbering, production sets |
| **Case Management** | Full lifecycle management with hearing scheduler, court calendar, task tracking, client portal |
| **AI Legal Research** | Semantic search across Indian case law, multi-lingual support (10+ Indian languages), citation analysis |
| **Digital Evidence Intelligence** | SHA-256 verified chain of custody, blockchain records, OCR processing, metadata extraction |
| **Investigation Analytics** | Neo4j entity relationship graphs, fraud network mapping, financial flow analysis |
| **Compliance Monitoring** | DPDP Act 2023, SEBI, RBI, AML frameworks with automated control testing |
| **AI Document Review** | GPT-4o powered review center, PDF annotation, relevance/privilege scoring |
| **Mobile Forensics** | Cellebrite integration, WhatsApp intelligence, location history, deleted data recovery |
| **AI Legal Copilot** | Streaming chat interface, document drafting (notices, petitions, bail applications) |
| **Timeline Viewer** | Chronological case event tracking with multi-category filtering |
| **Graph Analytics** | Canvas-based entity relationship visualization with risk scoring |

---

## Technology Stack

### Frontend
- **Framework**: Next.js 15.2 + React 19 (App Router, Server Components)
- **Language**: TypeScript 5.x
- **Styling**: TailwindCSS + ShadCN UI + custom glassmorphism design system
- **Animation**: Framer Motion
- **State**: Zustand (persist to sessionStorage) + TanStack Query v5
- **Charts**: Recharts
- **Monorepo**: Turborepo + pnpm workspaces

### Backend Services (ASP.NET Core 9)
- **Architecture**: Clean Architecture + DDD + CQRS (MediatR)
- **Services**: API Gateway, Identity, Case, Evidence, Investigation, Compliance
- **Auth**: JWT Bearer + Azure AD B2C + TOTP MFA
- **Patterns**: Repository, Unit of Work, Domain Events, Outbox

### AI Services (Python 3.12 + FastAPI)
- **RAG Pipeline**: Azure OpenAI GPT-4o + Azure AI Search (vector + hybrid)
- **OCR**: Azure Document Intelligence + custom layout analysis
- **Vision**: Computer vision for deepfake detection, face recognition, object detection
- **Frameworks**: LangChain, Semantic Kernel, OpenTelemetry

### Data Layer
- **Primary DB**: PostgreSQL 16 (Row Level Security, partitioned audit logs)
- **Cache**: Redis 7 (session, rate limiting, pub/sub)
- **Search**: Elasticsearch 8 (full-text, audit log ingestion)
- **Graph DB**: Neo4j 5 (investigation intelligence, fraud networks)
- **Vector DB**: Azure AI Search (legal document embeddings)

### Cloud & Infrastructure (Azure)
- **Compute**: AKS (Azure Kubernetes Service) with GPU node pool for vision
- **AI**: Azure OpenAI, Azure AI Search, Azure Document Intelligence
- **Storage**: Azure Blob Storage (GRS), Azure Service Bus (Premium)
- **Security**: Azure Key Vault (Premium), Azure AD B2C, Managed Identities
- **CDN/WAF**: Azure Front Door Premium
- **IaC**: Terraform, Helm 3, Docker

### DevOps
- **CI/CD**: GitHub Actions (lint → test → security scan → build → deploy)
- **Testing**: Vitest (frontend), xUnit + integration tests (backend), pytest (AI)
- **Security**: Trivy, OWASP Dependency Check, Semgrep SAST
- **Observability**: Prometheus + Grafana + ELK Stack + Jaeger (OpenTelemetry)

---

## Repository Structure

```
nyayaone/
├── apps/
│   ├── web/                          # Next.js 15 frontend
│   │   ├── src/
│   │   │   ├── app/                  # App Router pages
│   │   │   │   ├── dashboard/        # Command center
│   │   │   │   ├── cases/            # Case management
│   │   │   │   ├── ediscovery/       # eDiscovery workspace
│   │   │   │   ├── evidence/         # Evidence platform
│   │   │   │   ├── investigation/    # Investigation analytics
│   │   │   │   ├── copilot/          # AI legal copilot
│   │   │   │   ├── research/         # Legal research
│   │   │   │   ├── compliance/       # Compliance dashboard
│   │   │   │   ├── timeline/         # Case timeline viewer
│   │   │   │   ├── graph/            # Entity relationship graph
│   │   │   │   ├── review/           # AI document review center
│   │   │   │   ├── forensics/        # Mobile forensics
│   │   │   │   ├── auth/login/       # Login + MFA
│   │   │   │   └── onboarding/       # Tenant onboarding wizard
│   │   │   ├── components/
│   │   │   │   └── layout/           # Sidebar, Topbar, AppLayout
│   │   │   ├── lib/                  # API client, utils
│   │   │   ├── store/                # Zustand stores
│   │   │   └── types/                # TypeScript types
│   │   └── .env.local.example
│   └── mobile/                       # Expo React Native app
│       └── src/screens/              # Dashboard screen
│
├── services/                         # ASP.NET Core 9 microservices
│   ├── api-gateway/
│   │   └── src/Middleware/
│   │       └── SecurityMiddleware.cs # Security, RBAC, audit logging
│   ├── case-service/
│   │   └── src/
│   │       ├── Domain/Entities/Case.cs
│   │       ├── Application/Cases/Commands/
│   │       └── Infrastructure/Controllers/
│   └── identity-service/
│       └── src/
│           ├── Program.cs
│           └── Controllers/AuthController.cs
│
├── ai-services/                      # Python FastAPI AI services
│   ├── rag-service/
│   │   ├── main.py
│   │   ├── app/services/rag_pipeline.py
│   │   └── requirements.txt
│   ├── ocr-service/main.py
│   └── vision-service/main.py
│
├── database/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql    # Full PostgreSQL schema
│   │   └── 002_neo4j_graph_schema.cypher
│   └── seeds/
│
├── infrastructure/
│   ├── docker/
│   │   ├── docker-compose.yml        # Full local stack
│   │   ├── Dockerfile.web
│   │   └── Dockerfile.ai
│   ├── kubernetes/
│   │   ├── namespaces/nyayaone-namespace.yaml
│   │   └── services/case-service.yaml
│   ├── helm/
│   │   └── nyayaone/
│   │       ├── Chart.yaml
│   │       ├── values.yaml           # Base values
│   │       ├── values-production.yaml
│   │       ├── values-staging.yaml
│   │       └── templates/
│   ├── terraform/
│   │   ├── main.tf                   # AKS, PostgreSQL, Redis, AI services
│   │   └── variables.tf
│   └── monitoring/
│       ├── prometheus.yml
│       ├── alert-rules.yml
│       ├── grafana/dashboards/
│       ├── logstash/pipelines/
│       └── kibana/dashboards/
│
├── .github/workflows/
│   └── ci-cd.yml                     # Full CI/CD pipeline
├── .env.example                      # Environment variable template
├── package.json                      # pnpm workspace root
├── turbo.json                        # Turborepo config
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **pnpm** 9+
- **.NET SDK** 9.0+
- **Python** 3.12+
- **Docker** and **Docker Compose**
- **Azure CLI** (for cloud deployment)

### Quick Start (Local Development)

**1. Clone and install dependencies**

```bash
git clone https://github.com/your-org/nyayaone-ai.git
cd nyayaone-ai
pnpm install
```

**2. Set up environment variables**

```bash
cp .env.example .env.local
# Edit .env.local with your Azure credentials and database settings
cp apps/web/.env.local.example apps/web/.env.local
```

**3. Start the full stack with Docker Compose**

```bash
docker-compose -f infrastructure/docker/docker-compose.yml up -d
```

This starts:
- PostgreSQL 16 + Neo4j 5 + Redis 7 + Elasticsearch 8
- All backend microservices (API Gateway, Case, Identity, Evidence...)
- All AI services (RAG, OCR, Vision)
- Prometheus + Grafana + Kibana monitoring

**4. Run database migrations**

```bash
psql $POSTGRES_CONNECTION_STRING -f database/migrations/001_initial_schema.sql
```

**5. Start the frontend**

```bash
pnpm dev
# → Next.js available at http://localhost:3000
```

**6. Seed demo data (optional)**

```bash
SEED_DEMO_DATA=true pnpm run seed
```

---

## Deployment

### Staging

```bash
# Deploy to staging AKS cluster
helm upgrade --install nyayaone ./infrastructure/helm/nyayaone \
  --namespace nyayaone \
  --create-namespace \
  --values ./infrastructure/helm/nyayaone/values-staging.yaml \
  --set global.image.tag=sha-$(git rev-parse --short HEAD) \
  --wait --timeout 10m --atomic
```

### Production (Blue-Green)

Production deployments are handled automatically by the GitHub Actions CI/CD pipeline on push to `main`. The pipeline:

1. Runs lint, type-check, frontend tests, backend tests, AI service tests
2. Runs Trivy vulnerability scan + OWASP Dependency Check + Semgrep SAST
3. Builds and pushes Docker images to Azure Container Registry
4. Deploys Green environment to AKS
5. Runs smoke tests against Green
6. Flips service selector from Blue → Green
7. Monitors error rate for 5 minutes
8. Cleans up Blue environment (or rolls back on failure)

### Terraform (Infrastructure Provisioning)

```bash
cd infrastructure/terraform
terraform init
terraform plan -out=tfplan
terraform apply tfplan
```

---

## Security Architecture

### Multi-Tenant Isolation
- PostgreSQL **Row Level Security** enforced at the database layer
- JWT `tenant_id` claim validated in `SecurityMiddleware` on every request
- Kubernetes **NetworkPolicy** — default deny, allow only intra-namespace traffic
- Per-tenant rate limiting via Redis (`rl:{tenantId}:{path}`)

### Authentication & Authorization
- JWT Bearer tokens (HS256 with 64-char secret, 60-min expiry)
- **TOTP MFA** (RFC 6238) — required for all users, backup codes provided
- **Azure AD SSO** via B2C
- RBAC permission matrix: `super_admin` → `tenant_admin` → `attorney` → `investigator` → `paralegal` → `auditor` → `client`

### Immutable Audit Logs
- Every non-GET request logged with HMAC-SHA256 signature
- PostgreSQL partition table with `ON UPDATE/DELETE DO INSTEAD NOTHING` rule
- Audit log write failure triggers critical alert (`AuditLogIngestionFailure`)
- Evidence hash mismatches trigger instant critical alert (`EvidenceTamperingDetected`)

### Zero-Trust Network
- All services use TLS + mTLS in production
- Workload Identity (Azure Managed Identities) — no static credentials
- Secrets fetched from Azure Key Vault at runtime (no secrets in environment variables or config maps)
- `readOnlyRootFilesystem: true` + `drop: [ALL]` capabilities on all containers

---

## RBAC Roles

| Role | Key Permissions |
|------|----------------|
| `super_admin` | All permissions (`*`) |
| `tenant_admin` | Full tenant management, user management, all case/evidence/discovery/AI ops |
| `attorney` | Case create/read/update, evidence upload/read, eDiscovery review, full AI access |
| `investigator` | Case read, evidence upload + chain of custody, investigation create/analyze, AI search |
| `paralegal` | Case read, evidence read, eDiscovery review, AI search |
| `auditor` | Case read, evidence read, audit log read |
| `client` | Case read only |

---

## Indian Legal Compliance

- **DPDP Act 2023** — Data Principal rights, consent management, data localization
- **IT Act 2000** (Sections 65B, 66C, 66D) — Electronic evidence admissibility
- **Indian Evidence Act 1872** — Chain of custody, digital evidence standards
- **SEBI Regulations** — Compliance monitoring for listed entities
- **RBI Guidelines** — AML/KYC compliance workflows
- **Bar Council Regulations** — Attorney-client privilege protection
- **Court formats** — Chargesheet templates, petition formats, vakalatnama

---

## Observability

| Tool | Purpose | Access |
|------|---------|--------|
| Grafana | Platform metrics, AI performance, business KPIs | `http://localhost:3001` |
| Kibana | Log analysis, security audit dashboard | `http://localhost:5601` |
| Jaeger | Distributed tracing (OpenTelemetry) | `http://localhost:16686` |
| Prometheus | Metrics scraping & alerting | `http://localhost:9090` |

### Key Metrics

- `nyayaone_active_cases_total` — Active cases by tenant
- `nyayaone_evidence_items_total` — Total evidence items
- `nyayaone_ai_insights_generated_total` — AI analysis throughput
- `nyayaone_ediscovery_documents_processed_total` — eDiscovery processing rate
- `nyayaone_evidence_hash_mismatch_total` — **CRITICAL**: Evidence tampering indicator
- `nyayaone_audit_log_write_errors_total` — **CRITICAL**: Audit integrity indicator

---

## API Documentation

After starting the development stack, API documentation is available at:

- **API Gateway Swagger**: `http://localhost:8080/swagger`
- **Case Service Swagger**: `http://localhost:8082/swagger`
- **Identity Service Swagger**: `http://localhost:8081/swagger`
- **RAG Service OpenAPI**: `http://localhost:8001/docs`
- **OCR Service OpenAPI**: `http://localhost:8002/docs`
- **Vision Service OpenAPI**: `http://localhost:8003/docs`

---

## Architecture Decisions

**Why ASP.NET Core for backend services?**
Strong type system, excellent performance, native Azure SDK support, and mature enterprise patterns (MediatR, EF Core, SignalR).

**Why Python for AI services?**
The AI/ML ecosystem (LangChain, Semantic Kernel, OpenCV, Tesseract) is Python-native. FastAPI provides near-equivalent performance to .NET for I/O-bound workloads.

**Why PostgreSQL over a distributed DB?**
Legal data requires ACID transactions (evidence chain of custody, audit logs). PostgreSQL's RLS, partitioning, and full-text search cover all requirements without operational complexity.

**Why Neo4j?**
Investigation intelligence requires graph traversal patterns (fraud network discovery, shortest path between entities, community detection) that are impractical in relational databases.

**Why blue-green deployment?**
Legal platforms cannot afford rollbacks that require database migrations — blue-green allows instant traffic switch and instant rollback without data changes.

---

## License

Proprietary — NyayaOne Technologies Pvt. Ltd.

For licensing inquiries: legal@nyayaone.ai

---

*Built with love for India's legal ecosystem. Justice, accelerated.*
