# CineBuzz AI - Getting Started Guide

## Prerequisites

Before you start, ensure you have the following installed:

- **Docker Desktop** (includes Docker and Docker Compose)
- **Git** for version control
- **Visual Studio Code** (recommended)
- **Node.js 18+** (for frontend development)
- **.NET 8.0 SDK** (for backend development)
- **Python 3.11+** (for AI services)
- **Azure CLI** (for cloud operations)

## Option 1: Quick Start with Docker

The fastest way to get the entire platform running locally.

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cinebuzz-ai.git
   cd CineBuzz-AI
   ```

2. **Start all services**
   ```bash
   docker-compose -f devops/docker-compose.yml up -d
   ```

3. **Verify all services are running**
   ```bash
   docker-compose -f devops/docker-compose.yml ps
   ```

4. **Access the applications**
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:5000
   - **API Documentation**: http://localhost:5000/swagger
   - **AI Services**: http://localhost:8000/api/docs
   - **Nginx**: http://localhost:80

5. **Stop services when done**
   ```bash
   docker-compose -f devops/docker-compose.yml down
   ```

## Option 2: Development Setup (Native)

For developing specific components.

### Backend Setup

```bash
# Navigate to backend
cd backend

# Restore dependencies
dotnet restore

# Build
dotnet build

# Run
dotnet run
```

The backend will be available at `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Set up environment
cp .env.example .env.local

# Run development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### AI Services Setup

```bash
# Navigate to AI services
cd ai-services

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env

# Run
python src/main.py
```

The AI services will be available at `http://localhost:8000`

## First Steps

### 1. Login to the Application

1. Open http://localhost:3000
2. Click "Sign Up"
3. Enter your email and password
4. Verify email (in development, you can skip this)

### 2. Create Your First Project

1. Click "New Project"
2. Enter project details
3. Select a movie from the list or create a new one
4. Click "Create"

### 3. Upload a Video

1. Go to your project
2. Click "Upload Asset"
3. Select a video file from your computer
4. Wait for upload to complete

### 4. Analyze the Video

1. Once upload is complete, click "Analyze"
2. System will detect scenes, emotions, and viral moments
3. Wait for analysis to complete

### 5. Generate Content

1. Go to "Generate Content"
2. Select content type (Caption, Hashtag, Poster, etc.)
3. Configure generation parameters
4. Click "Generate"
5. Review the generated content

### 6. Publish to Social Media

1. Go to "Social Publishing"
2. Select platforms (Instagram, Facebook, YouTube, etc.)
3. Choose generated content to publish
4. Set schedule or publish immediately
5. Click "Publish"

## Troubleshooting

### Docker Issues

**Problem**: Containers fail to start
```bash
# Solution: Check logs
docker-compose -f devops/docker-compose.yml logs backend
docker-compose -f devops/docker-compose.yml logs frontend
```

**Problem**: Port already in use
```bash
# Solution: Change ports in docker-compose.yml or kill existing process
# On Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Database Connection Issues

**Problem**: Can't connect to SQL Server
```bash
# Solution: Check if container is running
docker ps | grep cinebuzz-db

# Access SQL Server directly
docker exec -it cinebuzz-db /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U SA -P "CineBuzz@123456"
```

### Frontend Issues

**Problem**: Blank page or won't load
```bash
# Solution: Clear cache and rebuild
cd frontend
rm -rf .next
npm run build
npm run dev
```

**Problem**: API calls failing with CORS error
```bash
# Solution: Check backend is running and CORS is configured
curl http://localhost:5000/health
```

### AI Services Issues

**Problem**: Python dependencies not installing
```bash
# Solution: Use specific Python version
python3.11 -m pip install -r requirements.txt
```

**Problem**: Out of memory errors
```bash
# Solution: Increase Docker memory allocation
# Docker Desktop Settings → Resources → Memory: 8GB or more
```

## Common Commands

### Docker Commands

```bash
# Start all services
docker-compose -f devops/docker-compose.yml up -d

# Stop all services
docker-compose -f devops/docker-compose.yml down

# View logs
docker-compose -f devops/docker-compose.yml logs -f backend

# View specific container logs
docker logs -f cinebuzz-backend

# Access container shell
docker exec -it cinebuzz-backend /bin/bash

# View running containers
docker ps

# Remove all containers and volumes
docker-compose -f devops/docker-compose.yml down -v
```

### Backend Commands

```bash
# Build
dotnet build

# Run
dotnet run

# Run tests
dotnet test

# Create migration
dotnet ef migrations add MigrationName --project backend

# Apply migrations
dotnet ef database update --project backend
```

### Frontend Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Type check
npm run type-check

# Run tests
npm test
```

### AI Services Commands

```bash
# Activate virtual environment
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run development server
python src/main.py

# Run tests
pytest

# Format code
black src/
```

## Development Workflow

### Making Changes

1. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** in the appropriate component

3. **Test your changes locally**
   ```bash
   # For backend
   cd backend && dotnet test
   
   # For frontend
   cd frontend && npm test
   
   # For AI services
   cd ai-services && pytest
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: description of changes"
   ```

5. **Push to your branch**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request** on GitHub

### Code Standards

- **Backend**: Follow C# coding guidelines
- **Frontend**: Follow TypeScript/React best practices
- **AI Services**: Follow PEP 8 Python standards
- **Git Commits**: Use conventional commits (feat:, fix:, docs:, etc.)

## Environment Variables

### Backend (.env or .env.local)

```env
ASPNETCORE_ENVIRONMENT=Development
ConnectionStrings__DefaultConnection=Server=localhost,1433;Database=CineBuzzAI;User Id=sa;Password=CineBuzz@123456;
Redis__Host=localhost
Redis__Port=6379
JWT__Secret=your-super-secret-key-min-32-characters
CORS__AllowedOrigins=http://localhost:3000,http://localhost:3001
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:5000
```

### AI Services (.env)

```env
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
REDIS_URL=redis://localhost:6379
ENVIRONMENT=development
```

## Next Steps

After setting up, explore:

1. **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - Understand the system design
2. **[API.md](./docs/API.md)** - Learn about API endpoints
3. **[DEPLOYMENT.md](./docs/DEPLOYMENT.md)** - Deploy to production
4. **Source Code** - Explore and understand the codebase

## Getting Help

- Check the **[docs/](./docs/)** directory for detailed guides
- Review the **[GitHub Issues](https://github.com/yourusername/cinebuzz-ai/issues)** for known problems
- Create a new issue if you encounter problems
- Contact support: support@cinebuzz.io

Happy coding! 🚀
