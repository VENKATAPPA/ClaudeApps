# NyayaVerse AI — Local Development Setup

## Quick Start (Docker Compose)

The fastest way to run the full platform locally:

```bash
# Clone repository
git clone https://github.com/nyayaverse/nyayaverse-ai.git
cd nyayaverse-ai

# Copy environment file
cp .env.example .env
# Edit .env — add your Azure OpenAI key (required for AI features)

# Start everything
docker compose up -d

# Check status
docker compose ps
```

Services available after startup:
| Service | URL |
|---------|-----|
| Web Frontend | http://localhost:3000 |
| API Gateway | http://localhost:8080 |
| Identity Service | http://localhost:5001/swagger |
| AI Chat Service | http://localhost:5003/swagger |
| RAG Pipeline | http://localhost:8000/docs |
| Qdrant Dashboard | http://localhost:6333/dashboard |
| Grafana | http://localhost:3001 (admin/admin) |
| Prometheus | http://localhost:9090 |

---

## Environment Variables

Create `.env` in project root:

```env
# Azure OpenAI (required for AI features)
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_KEY=your-key-here
AZURE_OPENAI_DEPLOYMENT=gpt-4o
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=text-embedding-3-large

# Azure Form Recognizer (optional — OCR features)
AZURE_FORM_RECOGNIZER_ENDPOINT=https://your-fr.cognitiveservices.azure.com/
AZURE_FORM_RECOGNIZER_KEY=your-key-here

# Azure Blob (optional — document upload)
AZURE_BLOB_CONNECTION=UseDevelopmentStorage=true

# JWT
JWT_SECRET=local-dev-secret-minimum-32-chars-long
JWT_ISSUER=NyayaVerse
JWT_AUDIENCE=NyayaVerseClients

# Database
SQL_SA_PASSWORD=NyayaDev@2024!
REDIS_PASSWORD=NyayaRedis@2024

# SendGrid (optional — email)
SENDGRID_API_KEY=

# Neo4j
NEO4J_AUTH=neo4j/NyayaNeo4j@2024
```

---

## Running Individual Services

### .NET Backend Service

```bash
cd src/backend/services/NyayaVerse.IdentityService
dotnet restore
dotnet run

# Or with watch (auto-reload)
dotnet watch run
```

### Python RAG Pipeline

```bash
cd src/ai/rag_pipeline
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start service
uvicorn main:app --reload --port 8000

# Index sample data (Constitution)
curl -X POST http://localhost:8000/api/v1/index/constitution
```

### Next.js Frontend

```bash
cd src/frontend/nyayaverse-web
npm install

# Development server
npm run dev
# → http://localhost:3000

# Type check
npm run type-check

# Lint
npm run lint

# Build
npm run build
```

---

## Database Management

### Apply Migrations (.NET EF Core)

```bash
# Identity Service
cd src/backend/services/NyayaVerse.IdentityService
dotnet ef database update

# Apply SQL scripts manually
sqlcmd -S localhost -U sa -P "NyayaDev@2024!" -i database/scripts/001_master_schema.sql
sqlcmd -S localhost -U sa -P "NyayaDev@2024!" -i database/scripts/002_users_schema.sql
# ... repeat for all scripts
```

### Qdrant

Qdrant runs on localhost:6333. Collections are auto-created on first index.

```bash
# Check collections
curl http://localhost:6333/collections

# Seed Constitution (fast, ~500 chunks)
curl -X POST http://localhost:8000/api/v1/index/constitution
```

---

## Testing

### Unit Tests (.NET)

```bash
dotnet test src/backend/NyayaVerse.sln --verbosity normal
```

### Frontend Tests

```bash
cd src/frontend/nyayaverse-web
npm run test         # Jest unit tests
npm run test:e2e     # Playwright E2E (requires dev server)
```

### Python Tests

```bash
cd src/ai/rag_pipeline
pytest tests/ -v
```

---

## VS Code Configuration

Recommended extensions (`.vscode/extensions.json` included):
- C# Dev Kit
- Python (Pylance)
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- REST Client (for .http test files)
- Docker
- Kubernetes

Launch configurations in `.vscode/launch.json` allow F5 debugging of any service.

---

## Troubleshooting

**SQL Server won't start on Apple Silicon:**
```bash
# Use Azure SQL Edge instead (ARM-compatible)
# In docker-compose.yml, change image to:
image: mcr.microsoft.com/azure-sql-edge:latest
```

**Qdrant out of memory:**
```bash
# Reduce memory limit in docker-compose.yml
mem_limit: 2g  # default is 4g
```

**Azure OpenAI rate limits:**
- Chat feature will still work with mocked responses
- Set `USE_MOCK_AI=true` in `.env` to bypass OpenAI calls

**Frontend can't reach API:**
- Ensure `NEXT_PUBLIC_API_URL=http://localhost:8080` in `src/frontend/nyayaverse-web/.env.local`
