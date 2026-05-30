# CineBuzz AI - Enterprise Movie Promotion Platform

A comprehensive AI-powered platform for creating viral promotional content automatically for social media platforms.

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Contributing](#contributing)

## 🎯 Project Overview

CineBuzz AI is an enterprise-grade platform that helps movie production houses, OTT platforms, music labels, influencers, and marketing teams create viral promotional content automatically.

### Key Capabilities

- **AI Video Generation**: Auto-generate teasers, reels, shorts, and promos
- **Scene Detection**: Detect emotional, action, comedy, and viral moments
- **Caption Generation**: Create viral captions in 6+ languages
- **Hashtag Engine**: Generate trending hashtags with analytics
- **Poster Generation**: Create cinematic and AI-generated posters
- **Voice Synthesis**: AI narration and multilingual dubbing
- **Social Media Automation**: Auto-publish across all platforms
- **Analytics Dashboard**: Track engagement and virality scores
- **Meme Generator**: Create viral meme content

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  ┌──────────────────┐                   ┌──────────────────┐ │
│  │  Next.js Web App │                   │  React Native    │ │
│  │   (TypeScript)   │                   │   Mobile App     │ │
│  └──────────────────┘                   └──────────────────┘ │
└──────────────────┬──────────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────────┐
│              API Gateway / Load Balancer                    │
│                  (Azure API Management)                      │
└──────────────────┬──────────────────────────────────────────┘
                   │
        ┌──────────┼──────────┐
        │          │          │
        ▼          ▼          ▼
┌─────────────┐ ┌──────────┐ ┌──────────────┐
│  Backend    │ │   AI     │ │  Real-time   │
│  .NET Core  │ │ Services │ │  Services    │
│  Clean Arch │ │ (FastAPI)│ │ (SignalR)    │
└──────┬──────┘ └────┬─────┘ └──────┬───────┘
       │             │               │
       └─────────────┼───────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
   ┌────────┐  ┌─────────┐  ┌──────────┐
   │ SQL DB │  │ Redis   │  │ Azure    │
   │ Server │  │ Cache   │  │ Storage  │
   └────────┘  └─────────┘  └──────────┘
```

## 💻 Technology Stack

### Frontend
- **React.js** with **Next.js** for server-side rendering
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Redux Toolkit** for state management

### Mobile
- **React Native** with Expo
- Cross-platform iOS and Android support

### Backend
- **ASP.NET Core 8.0** with Clean Architecture
- **Entity Framework Core** for ORM
- **JWT** for authentication
- **SignalR** for real-time updates
- **MediatR** for CQRS pattern

### AI & Video Processing
- **FastAPI** (Python) for microservices
- **OpenAI API** for content generation
- **Whisper AI** for speech-to-text
- **FFmpeg & MoviePy** for video processing
- **Stable Diffusion** for image generation
- **YOLOv8** for object detection
- **LangChain** for LLM orchestration

### Database
- **Microsoft SQL Server** for relational data
- **Redis** for caching and real-time data
- **Azure Blob Storage** for file storage

### DevOps & Cloud
- **Docker** for containerization
- **Kubernetes** via Azure Kubernetes Service
- **Terraform** for Infrastructure as Code
- **GitHub Actions** for CI/CD
- **Azure CDN** for content delivery

## ✨ Features

### 1. AI Video Generator
- Upload movie clips and automatic analysis
- Scene detection (action, dialogue, emotional, comedy, hero entry)
- Auto-generate teaser videos, Instagram reels, YouTube shorts
- Create 15s/30s/60s promotional videos
- Add cinematic transitions and beat-synced editing
- Multiple resolution exports

### 2. Caption Generator
- Viral captions, hero elevation, emotional, meme, hype, countdown
- Support for 6 languages (English, Kannada, Hindi, Tamil, Telugu, Malayalam)
- Engagement prediction and viral scoring

### 3. Hashtag Engine
- Trending hashtags generation
- Movie-specific, region-based, fan hashtags
- Real-time search volume analysis

### 4. Poster Generator
- Cinematic, 3D, motion, festival, release posters
- AI thumbnail generation
- YouTube thumbnails and OTT banners

### 5. Voice & Dubbing
- AI narration and text-to-speech
- Multilingual dubbing with lip-sync
- Speech cloning technology

### 6. Social Media Automation
- Integration with Instagram, Facebook, YouTube, Twitter, ShareChat, Moj, Josh
- Auto-posting with optimal timing prediction
- Campaign publishing automation

### 7. Analytics & Insights
- Engagement analytics and viral scoring
- Audience heatmaps and platform-wise performance
- Trending reels and viral sound analysis

### 8. Meme Generator
- Troll memes and hero elevation memes
- Fan edits and dialogue meme cards
- Viral reaction templates

## 📦 Installation

### Prerequisites
- Docker and Docker Compose
- Kubernetes (for production)
- .NET 8.0 SDK
- Node.js 18+
- Python 3.11+

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cinebuzz-ai.git
   cd cinebuzz-ai
   ```

2. **Copy environment files**
   ```bash
   cp .env.example .env
   cp frontend/.env.example frontend/.env.local
   cp ai-services/.env.example ai-services/.env
   ```

3. **Start with Docker Compose**
   ```bash
   docker-compose -f devops/docker-compose.yml up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - AI Services: http://localhost:8000
   - API Docs: http://localhost:5000/swagger

### Environment Variables

Create `.env` file:
```env
# Database
DB_CONNECTION_STRING=Server=localhost;Database=CineBuzzAI;User Id=sa;Password=YourPassword;

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key-min-32-chars

# API Keys
OPENAI_API_KEY=your-openai-key
ELEVENLABS_API_KEY=your-elevenlabs-key

# Azure
AZURE_STORAGE_CONNECTION_STRING=your-connection-string

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-password
```

## 🚀 Usage

### Creating a Project

1. **Upload Movie**
   - Create a new movie with basic details
   - Upload promotional materials

2. **Create Project**
   - Select movie and create a new project
   - Define target platforms and formats

3. **Upload Assets**
   - Upload video clips
   - System automatically analyzes and detects scenes

4. **Generate Content**
   - Select scenes for teasers
   - Generate captions, hashtags, posters
   - AI processes and creates content

5. **Publish**
   - Review generated content
   - Schedule or auto-publish to social platforms
   - Monitor analytics

### API Examples

#### Authentication
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Create Project
```bash
POST /api/movies/{movieId}/projects
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Summer Release Campaign",
  "description": "Social media content for movie release"
}
```

#### Upload Video
```bash
POST /api/videos/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

{
  "file": <video_file>,
  "projectId": "project_id"
}
```

#### Generate Caption
```bash
POST /api/caption/generate
Authorization: Bearer {token}
Content-Type: application/json

{
  "type": "viral",
  "language": "en",
  "text": "Movie scene description"
}
```

## 📚 API Documentation

Complete API documentation is available at:
- **Swagger UI**: `http://localhost:5000/swagger`
- **OpenAPI**: `http://localhost:5000/openapi.json`

## 🐳 Deployment

### Docker Compose (Development)
```bash
docker-compose -f devops/docker-compose.yml up -d
```

### Kubernetes (Production)

1. **Setup Azure AKS**
   ```bash
   cd devops/terraform
   terraform init
   terraform apply
   ```

2. **Deploy with Kubernetes**
   ```bash
   kubectl apply -f devops/k8s-deployment.yaml
   kubectl apply -n cinebuzz-ai -f devops/k8s-deployment.yaml
   ```

3. **Check deployment status**
   ```bash
   kubectl get pods -n cinebuzz-ai
   kubectl logs -n cinebuzz-ai deployment/backend
   ```

### CI/CD Pipeline

GitHub Actions automatically:
- Builds and tests code
- Creates Docker images
- Pushes to container registry
- Deploys to AKS

## 📊 Monitoring & Logging

- **Application Insights** for performance monitoring
- **Log Analytics** for centralized logging
- **Azure Monitor** for infrastructure metrics
- **Prometheus & Grafana** (optional)

## 🔒 Security

- JWT token-based authentication
- OAuth 2.0 integration
- API rate limiting
- Encrypted storage for sensitive data
- Role-based access control (RBAC)
- Secure file uploads with validation
- HTTPS/TLS for all communications

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

- Documentation: https://docs.cinebuzz.io
- Issues: GitHub Issues
- Email: support@cinebuzz.io

## 🎉 Acknowledgments

Built with cutting-edge AI and cloud technologies for the entertainment industry.
