# CineBuzz AI - Architecture & Design

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────────────────┬──────────────────────────────┐ │
│  │  Web Application (Next.js)│  Mobile App (React Native)  │ │
│  │  - Real-time preview     │  - On-the-go creation       │ │
│  │  - Video timeline editor │  - Content sharing          │ │
│  │  - Drag-drop interface   │  - Push notifications       │ │
│  └──────────────────────────┴──────────────────────────────┘ │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              API Gateway / Load Balancer                    │
│  - Request routing                                           │
│  - Rate limiting                                             │
│  - Authentication                                            │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌──────────────────┐┌──────────────────┐┌──────────────────┐
│   Backend API    ││  AI Services     ││ Real-time Hub    │
│ (ASP.NET Core)   ││ (FastAPI Python) ││ (SignalR)        │
│                  ││                  ││                  │
│ - Authentication ││ - Scene Detection││ - Live Updates   │
│ - Project Mgmt   ││ - Caption Gen    ││ - Notifications  │
│ - Social Posting ││ - Hashtag Gen    ││ - Collaboration  │
│ - Analytics      ││ - Poster Gen     ││                  │
│                  ││ - Voice Synthesis││                  │
└────┬─────────────┘└────┬─────────────┘└────┬─────────────┘
     │                   │                    │
     └───────────────────┼────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   ┌────────────┐  ┌──────────┐  ┌────────────┐
   │ SQL Server │  │ Redis    │  │ Azure      │
   │ Database   │  │ Cache    │  │ Storage    │
   └────────────┘  └──────────┘  └────────────┘
```

## Clean Architecture Layers

### Backend Structure

```
CineBuzz.Backend/
├── src/
│   ├── Core/
│   │   ├── Entities/          # Domain models
│   │   ├── Interfaces/        # Repository & service contracts
│   │   ├── DTOs/              # Data transfer objects
│   │   └── Business Logic/    # Application services
│   ├── Infrastructure/
│   │   ├── Data/              # EF Core context, migrations
│   │   ├── Repositories/      # Data access implementation
│   │   ├── ExternalServices/  # API integrations
│   │   └── Caching/           # Redis implementation
│   └── API/
│       ├── Controllers/       # HTTP endpoints
│       ├── Middleware/        # Authentication, logging
│       ├── Validators/        # Input validation
│       └── Mappings/          # DTO mappings
└── Tests/
    ├── UnitTests/
    ├── IntegrationTests/
    └── Fixtures/
```

## Database Schema

### Core Entities Relationships

```
Users (1) ──────────── (N) Movies
          ──────────── (N) Projects
          ──────────── (N) Notifications

Movies (1) ──────────── (N) Projects

Projects (1) ──────────── (N) VideoAssets
           ──────────── (N) AIJobs
           ──────────── (N) SocialPosts
           ──────────── (N) GeneratedCaptions
           ──────────── (N) GeneratedHashtags
           ──────────── (N) GeneratedPosters

VideoAssets (1) ──────────── (N) SceneDetections
```

## Microservices Boundary

### Services

1. **Authentication Service**
   - User registration/login
   - JWT token generation
   - OAuth integration
   - Password management

2. **Media Service**
   - Video upload/storage
   - Asset management
   - File operations
   - Thumbnail generation

3. **AI Processing Service**
   - Video analysis
   - Scene detection
   - Caption generation
   - Hashtag generation
   - Poster generation
   - Voice synthesis

4. **Content Service**
   - Project management
   - Content generation
   - Caption/hashtag management
   - Poster management

5. **Social Service**
   - Social media integration
   - Post scheduling
   - Platform publishing
   - Analytics aggregation

6. **Notification Service**
   - Real-time notifications
   - Event publishing
   - WebSocket management

7. **Analytics Service**
   - Engagement tracking
   - Viral score calculation
   - Trend analysis
   - Report generation

## Data Flow Diagrams

### Video Processing Pipeline

```
1. Upload Video
   ↓
2. Validate & Store
   ↓
3. Extract Metadata
   ↓
4. Scene Detection (YOLOv8 + Whisper)
   ├─→ Action Detection
   ├─→ Dialogue Detection
   ├─→ Emotion Analysis
   └─→ Viral Score Calculation
   ↓
5. Generate Captions
   ├─→ NLP Processing
   ├─→ Sentiment Analysis
   └─→ Multilingual Translation
   ↓
6. Generate Hashtags
   ├─→ Trend Analysis
   └─→ Search Volume
   ↓
7. Create Posters
   ├─→ AI Image Generation
   └─→ Template Selection
   ↓
8. Generate Voice-over
   ├─→ Text-to-Speech
   └─→ Dubbing Options
   ↓
9. Create Social Formats
   ├─→ Teaser (60s)
   ├─→ Reel (30s)
   └─→ Short (15s)
   ↓
10. Publish to Social Media
    ├─→ Instagram
    ├─→ YouTube
    ├─→ Facebook
    └─→ Other Platforms
```

### Project Creation Flow

```
User
  ↓
Create Project
  ├─→ Assign Movie
  ├─→ Set Target Platforms
  └─→ Define Campaign Goals
  ↓
Upload Assets
  ├─→ Video validation
  ├─→ Storage allocation
  └─→ Metadata extraction
  ↓
Configure AI Jobs
  ├─→ Scene detection params
  ├─→ Caption generation rules
  └─→ Poster style preferences
  ↓
Execute Pipeline
  ├─→ Parallel AI processing
  ├─→ Content generation
  └─→ Quality checks
  ↓
Review & Approve
  ├─→ Preview generated content
  ├─→ Edit/customize if needed
  └─→ Approve for publishing
  ↓
Schedule Publishing
  ├─→ Set publishing times
  ├─→ Select platforms
  └─→ Configure automation
  ↓
Monitor & Analyze
  ├─→ Real-time engagement
  ├─→ Viral score tracking
  └─→ Performance reports
```

## Security Architecture

```
┌─────────────────────────────────────────────┐
│          API Gateway / WAF                  │
│  - Rate limiting                            │
│  - Bot protection                           │
│  - DDoS mitigation                          │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│       Authentication Layer                  │
│  - JWT validation                           │
│  - OAuth 2.0 flow                           │
│  - Token refresh                            │
│  - Credential encryption                    │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│   Authorization Layer (RBAC)                │
│  - Role-based access control                │
│  - Policy-based permissions                 │
│  - Resource-level authorization             │
└────────────────┬────────────────────────────┘
                 │
┌────────────────▼────────────────────────────┐
│   Data Security                             │
│  - Encryption at rest                       │
│  - Encryption in transit (TLS)              │
│  - Secure key management (Azure Key Vault)  │
│  - Audit logging                            │
└─────────────────────────────────────────────┘
```

## Caching Strategy

### Multi-level Caching

1. **Client-side Caching**
   - Browser cache for static assets
   - Service worker for offline support
   - Redux store for state management

2. **Redis Cache**
   - User sessions
   - Project metadata
   - Generated content cache
   - API response caching
   - Rate limit counters

3. **Database Query Optimization**
   - Indexed columns
   - Query optimization
   - Connection pooling
   - Query result caching

4. **CDN Caching**
   - Static assets (JS, CSS)
   - Generated images/videos
   - Poster images
   - Video thumbnails

## Monitoring & Observability

### Logging

- **Structured Logging**: JSON format with Serilog
- **Centralized Logs**: Azure Log Analytics
- **Log Levels**: Debug, Info, Warning, Error, Fatal
- **Log Retention**: 30 days default, configurable

### Metrics

- Application Insights collects:
  - Request duration
  - Error rates
  - Dependency calls
  - Custom events
  - Page views

### Tracing

- End-to-end distributed tracing
- Correlation IDs for request tracking
- Service dependency mapping
- Performance bottleneck identification

### Alerting

- Alert rules for:
  - High error rates
  - Database connection failures
  - API response time degradation
  - Disk space issues
  - Memory pressure

## Performance Optimization

### Backend
- Connection pooling
- Query optimization with indexes
- Caching strategies (Redis)
- Async/await patterns
- Batch processing for bulk operations

### Frontend
- Code splitting and lazy loading
- Image optimization
- CSS/JS minification
- Service worker for offline support
- Virtual scrolling for large lists

### AI Services
- GPU acceleration
- Model caching
- Batch processing
- Async job queues
- Result caching

## Deployment Architecture

```
Code Repository (GitHub)
        ↓
GitHub Actions CI/CD Pipeline
  ├─ Build & Test
  ├─ Security Scanning
  ├─ Build Docker Images
  └─ Push to Container Registry
        ↓
Azure Container Registry
        ↓
Kubernetes Cluster (AKS)
  ├─ Backend Pods (3-10 replicas)
  ├─ Frontend Pods (3-10 replicas)
  ├─ AI Services Pods (2-5 replicas)
  └─ Database Pod (1 replica)
        ↓
Azure Services
  ├─ SQL Database
  ├─ Redis Cache
  ├─ Storage Account
  ├─ CDN
  └─ Application Insights
```

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Load balancing across pods
- Database read replicas
- Redis cluster mode
- CDN for static assets

### Vertical Scaling
- Pod resource requests/limits
- Node pool sizing
- Database compute scaling
- Cache memory allocation

### Database Scaling
- Connection pooling limits
- Query optimization
- Indexing strategy
- Sharding (future consideration)

## Disaster Recovery

### RTO/RPO Targets
- **RTO**: 1 hour
- **RPO**: 15 minutes

### Backup Strategy
- Database: Automated daily backups
- Storage: Geo-redundant replication
- Code: Git repository
- Configuration: Infrastructure as Code

### Failover Process
1. Detect primary failure
2. Promote secondary resources
3. Update DNS records
4. Notify stakeholders
5. Restore services
6. Monitor stability
7. Post-incident review

## Cost Optimization

### Strategies
- Reserved instances for databases
- Spot VMs for non-critical workloads
- CDN for content delivery
- Storage tiering (hot/cool/archive)
- Pod resource optimization
- Auto-scaling policies
