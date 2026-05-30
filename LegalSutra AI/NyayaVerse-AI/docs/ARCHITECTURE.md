# NyayaVerse AI — Architecture Documentation

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          NYAYAVERSE AI PLATFORM                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────┐  ┌────────────────┐  ┌──────────────────┐                 │
│  │  Web App    │  │  Mobile App    │  │  Admin Portal    │                 │
│  │ Next.js 14  │  │ React Native   │  │  (SystemAdmin)   │                 │
│  │ TypeScript  │  │ Expo Router    │  │                  │                 │
│  └──────┬──────┘  └───────┬────────┘  └────────┬─────────┘                 │
│         │                 │                    │                            │
│         └─────────────────┼────────────────────┘                            │
│                           ▼                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                     API GATEWAY (YARP)                                 │ │
│  │   Rate Limiting · JWT Validation · CORS · Request Routing              │ │
│  │   Port: 8080 | Replicas: 2-8 (HPA)                                    │ │
│  └───────┬───────┬──────┬──────┬──────┬──────┬──────┬──────┬─────────────┘ │
│          │       │      │      │      │      │      │      │               │
│   ┌──────▼─┐ ┌───▼──┐ ┌─▼───┐ ┌▼────┐ ┌▼───┐ ┌▼───┐ ┌▼──┐ ┌▼─────┐      │
│   │Identity│ │User  │ │AI   │ │AI   │ │Legal│ │OCR │ │Doc│ │Court │      │
│   │Service │ │Svc   │ │Chat │ │Reas.│ │Srch │ │Svc │ │Svc│ │Integ.│      │
│   │:5001   │ │:5002 │ │:5003│ │:5004│ │:5005│ │:5007│ │:50│ │:5010 │      │
│   └────────┘ └──────┘ └──┬──┘ └──┬──┘ └──┬──┘ └────┘ └───┘ └──────┘      │
│                           │       │       │                                 │
│   ┌────────────┐    ┌─────▼───────▼───────▼──────────────────────────────┐ │
│   │Notification│    │         RAG PIPELINE (Python FastAPI)               │ │
│   │Analytics  │    │  Embed → Retrieve → Generate → Hallucination Check  │ │
│   │Audit Svc  │    │  LangChain · LlamaIndex · Legal-BERT · Sentence-T   │ │
│   └────────────┘    └────────┬─────────────────────────────────────────── ┘ │
│                               │                                             │
│  ┌────────────────────────────▼───────────────────────────────────────────┐ │
│  │                        DATA LAYER                                      │ │
│  │                                                                        │ │
│  │  ┌──────────────────┐  ┌──────────┐  ┌───────────┐  ┌──────────────┐ │ │
│  │  │  Azure SQL DB    │  │  Redis   │  │  Qdrant   │  │    Neo4j     │ │ │
│  │  │  (8 databases)   │  │ (Cache)  │  │ (Vectors) │  │  (KG Graph)  │ │ │
│  │  │  MSSQL 2022      │  │  7-alpine│  │  v1.11    │  │  5-community │ │ │
│  │  └──────────────────┘  └──────────┘  └───────────┘  └──────────────┘ │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                      AZURE AI SERVICES                                 │ │
│  │  GPT-4o (Chat/Analysis) · text-embedding-3-large · Form Recognizer    │ │
│  │  Language API (NER) · Translator (22 Indian languages)                │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Microservices Catalogue

| Service | Port | Tech | Responsibilities |
|---------|------|------|-----------------|
| **API Gateway** | 8080 | .NET 9 + YARP | Routing, rate limiting (100/min), JWT validation, CORS |
| **Identity Service** | 5001 | .NET 9 + ASP.NET Identity | Registration, login, JWT/refresh tokens, email verification, RBAC |
| **User Service** | 5002 | .NET 9 + EF Core | Lawyer/Judge profiles, bar council verification, subscriptions |
| **AI Chat Service** | 5003 | .NET 9 + SignalR | Legal AI assistant, SSE streaming, session management, citations |
| **AI Reasoning Service** | 5004 | .NET 9 | Case probability analysis, precedent search, risk assessment |
| **Legal Search Service** | 5005 | .NET 9 | Semantic search across Constitution/Acts/Judgments via Qdrant |
| **OCR Service** | 5007 | .NET 9 + Form Recognizer | Document text extraction, clause detection, signature verification |
| **Judgment Service** | 5006 | .NET 9 | Supreme Court/HC judgment indexing, summarization |
| **Notification Service** | 5008 | .NET 9 + SendGrid/FCM | Email, push, SMS notifications |
| **Analytics Service** | 5009 | .NET 9 | Court backlog tracking, AI usage metrics, legal trend analysis |
| **Audit Service** | 5011 | .NET 9 | Security event logging, compliance audit trail (DPDP Act) |
| **Document Service** | 5012 | .NET 9 + Azure Blob | Document upload, versioning, secure download URLs |
| **Court Integration** | 5010 | .NET 9 | eCourts API, case status tracking, cause list |
| **RAG Pipeline** | 8000 | Python + FastAPI | Vector indexing, semantic retrieval, hallucination checking |

---

## AI Architecture — RAG Pipeline

```
User Query (any of 22 Indian languages)
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │                   LegalRAGEngine                             │
   │                                                              │
   │  1. EMBED  ── text-embedding-3-large (1536 dims)            │
   │         │                                                    │
   │  2. RETRIEVE ── Parallel Qdrant search across collections:  │
   │         │    • constitution (500K chunks)                    │
   │         │    • supreme_court (2M chunks)                     │
   │         │    • legislation (1M chunks)                       │
   │         │    • legal_principles (200K chunks)                │
   │         │    • high_court_judgments (3M chunks)              │
   │         │                                                    │
   │  3. BUILD CONTEXT ── numbered [Ref:N] citations             │
   │         │                                                    │
   │  4. GENERATE ── GPT-4o with legal system prompt             │
   │         │       + context + user query                       │
   │         │                                                    │
   │  5. HALLUCINATE CHECK ── regex: all cited refs in context?  │
   │         │                                                    │
   │  6. SCORE CONFIDENCE ── 0.0–1.0 based on:                  │
   │              • retrieval similarity scores                   │
   │              • hallucination pass/fail                       │
   │              • citation completeness                         │
   └─────────────────────────────────────────────────────────────┘
         │
         ▼
   Response with: answer, citations, confidence, sources
```

---

## Database Design

### SQL Server (8 databases)
- **NyayaVerseIdentity** — ASP.NET Identity tables (users, roles, tokens)
- **NyayaVerseUsers** — Lawyer/Judge profiles, subscriptions, verification
- **NyayaVerseCases** — Courts, case records, hearings, documents
- **NyayaVerseAI** — Case analysis results (JSON), AI model logs
- **NyayaVerseAIChat** — Chat sessions, messages, legal drafts
- **NyayaVerseJudgments** — Judgments with full-text index, Constitution articles, Acts
- **NyayaVerseAnalytics** — Usage metrics, court backlog snapshots
- **NyayaVerseAudit** — Audit logs, security events (DPDP compliance)

### Qdrant (Vector Collections)
```
collection: constitution
  vectors: 1536 dims (text-embedding-3-large)
  points: ~500,000
  payload: { article_number, part, title, content }

collection: supreme_court
  vectors: 1536 dims
  points: ~2,000,000
  payload: { case_citation, year, court, bench, headnote }

collection: legislation
  vectors: 1536 dims
  points: ~1,000,000
  payload: { act_name, section, amendment_year }

collection: high_court_judgments
  vectors: 1536 dims
  points: ~3,000,000
  payload: { court, year, judge, citations }
```

### Neo4j (Knowledge Graph)
```
(:Judge)-[:DELIVERED]->(:Judgment)
(:Judgment)-[:CITES]->(:Judgment)
(:Judgment)-[:INTERPRETS]->(:Act)
(:Act)-[:AMENDS]->(:Act)
(:Court)-[:BOUND_BY]->(:Court)
(:Judgment)-[:APPLIES]->(:ConstitutionArticle)
(:Lawyer)-[:ARGUED]->(:Judgment)
```

---

## Security Architecture

### Authentication & Authorization
- **JWT RS256** — Access tokens (60 min), Refresh tokens (30 days, rotation)
- **7 Roles**: Citizen, Lawyer, Judge, GovernmentOfficial, LegalResearcher, LawFirmAdmin, SystemAdmin
- **Claims**: userId, email, userType, isVerified, language, roles

### Network Security
- **NGINX Ingress** with SSL termination (Let's Encrypt)
- **Kubernetes NetworkPolicy** — pods can only communicate with declared peers
- **Azure Private Endpoints** — SQL Server and Storage not exposed to internet
- **Azure Key Vault** — all secrets; CSI driver mounts secrets as env vars at pod startup
- **mTLS** between services (future: Istio service mesh)

### DPDP Act 2023 Compliance
- **Data minimisation**: only legally required fields collected
- **Consent management**: explicit consent for each data category
- **Right to erasure**: soft-delete + scheduled purge pipeline
- **Audit trail**: every data mutation logged in AuditService
- **Data residency**: all resources in Central India / South India regions

---

## Kubernetes Workloads

| Workload | Type | Replicas | HPA |
|---------|------|---------|-----|
| api-gateway | Deployment | 2 | 2–8 (CPU 75%) |
| identity-service | Deployment | 2 | — |
| ai-chat-service | Deployment | 3 | 2–10 (CPU 70%, Mem 80%) |
| ai-reasoning-service | Deployment | 2 | 1–6 (CPU 65%) |
| legal-search-service | Deployment | 2 | — |
| rag-pipeline | Deployment | 2 | 2–8 (CPU 70%) |
| sql-server | StatefulSet | 1 | — (Azure SQL in prod) |
| redis | StatefulSet | 1 | — |
| qdrant | StatefulSet | 1 | — |
| neo4j | StatefulSet | 1 | — |
| nyayaverse-web | Deployment | 2 | — |

---

## Performance Targets (SLOs)

| Metric | Target | Measurement |
|--------|--------|-------------|
| API Gateway p99 latency | < 500ms | Prometheus |
| AI Chat response start | < 2s | Client-side |
| Legal search p95 | < 3s | Prometheus |
| RAG query end-to-end | < 8s | Application metric |
| System availability | 99.9% | Azure Monitor |
| OCR processing (per page) | < 5s | Application metric |

---

## Scaling Decisions

### AI Node Pool
AI services are scheduled exclusively on the `aipool` node pool via:
```yaml
nodeSelector:
  workload-type: ai
tolerations:
  - key: workload
    operator: Equal
    value: ai
    effect: NoSchedule
```
This allows the AI pool to scale independently from application nodes.

### Redis Caching Strategy
- **JWT token blacklist**: TTL = token expiry
- **API rate limit counters**: TTL = window size
- **Search result cache**: TTL = 5 minutes, key = hash(query+scope)
- **AI response cache**: TTL = 1 hour, key = hash(sessionId+messageId)
- **Constitution article cache**: TTL = 24 hours (immutable content)

---

## Integration Points

### eCourts API
- Base URL: `https://services.ecourts.gov.in/ecourtindia_v6/`
- Endpoints used: case search, case detail, hearing history
- Authentication: API key in header

### India Code (Ministry of Law)
- Bulk download API for Acts and Amendments
- Scheduled nightly refresh in RAG indexer

### Legal Information Institute (LII India)
- Supreme Court judgment feed (RSS + bulk export)
- Full-text indexed in Qdrant

### Azure Communication Services (future)
- Replace SendGrid for Aadhaar OTP delivery
- Unified SMS/WhatsApp/email channel
