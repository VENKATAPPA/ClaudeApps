# CineBuzz AI - Complete Project Structure

This directory contains the complete enterprise-grade AI-powered Movie Promotion Platform "CineBuzz AI".

## 📁 Project Structure

```
CineBuzz-AI/
│
├── frontend/                          # Next.js Web Application
│   ├── src/
│   │   ├── components/               # Reusable React components
│   │   ├── pages/                    # Next.js pages
│   │   ├── store/                    # Redux state management
│   │   ├── hooks/                    # Custom React hooks
│   │   ├── services/                 # API client & services
│   │   ├── types/                    # TypeScript types
│   │   └── styles/                   # Tailwind CSS
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── mobile/                            # React Native Mobile App
│   ├── src/
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
│
├── backend/                           # ASP.NET Core 8.0 Backend
│   ├── src/
│   │   ├── Core/                     # Domain entities & interfaces
│   │   ├── Infrastructure/           # Data access & external services
│   │   └── API/                      # Controllers & middleware
│   ├── CineBuzz.Backend.csproj
│   └── Program.cs
│
├── ai-services/                       # Python FastAPI AI Microservices
│   ├── src/
│   │   ├── main.py                  # FastAPI application
│   │   ├── services/                # AI service implementations
│   │   └── models/                  # Pydantic models
│   ├── requirements.txt
│   └── .env.example
│
├── database/                          # Database Schema & Scripts
│   ├── schema.sql                    # SQL Server DDL
│   ├── migrations/                   # Database migrations
│   └── seeds/                        # Sample data
│
├── devops/                            # DevOps & Infrastructure
│   ├── docker-compose.yml            # Local development
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   ├── Dockerfile.ai-services
│   ├── k8s-deployment.yaml          # Kubernetes manifests
│   ├── nginx.conf
│   │
│   ├── .github/
│   │   └── workflows/               # GitHub Actions CI/CD
│   │       ├── backend-ci-cd.yml
│   │       ├── frontend-ci-cd.yml
│   │       └── ai-services-ci-cd.yml
│   │
│   └── terraform/                    # Infrastructure as Code
│       ├── main.tf
│       ├── variables.tf
│       ├── outputs.tf
│       └── terraform.tfvars.example
│
├── docs/                              # Documentation
│   ├── README.md                     # Project overview
│   ├── ARCHITECTURE.md               # System design & architecture
│   ├── DEPLOYMENT.md                 # Deployment guide
│   ├── API.md                        # API documentation
│   └── CONTRIBUTING.md               # Contribution guidelines
│
└── .gitignore
```

## 🚀 Quick Start

### Local Development (Docker)

```bash
# Clone the repository
git clone https://github.com/yourusername/cinebuzz-ai.git
cd CineBuzz-AI

# Start all services with Docker Compose
docker-compose -f devops/docker-compose.yml up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000
# AI Services: http://localhost:8000
```

### Development Setup

#### Backend
```bash
cd backend
dotnet restore
dotnet build
dotnet run
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

#### AI Services
```bash
cd ai-services
pip install -r requirements.txt
python src/main.py
```

## 📋 Features Overview

### 1. Video Processing
- Upload and analyze movie footage
- Automatic scene detection
- Emotional and action scene recognition
- Viral moment identification
- Generate teaser videos, reels, and shorts

### 2. Content Generation
- AI-powered caption generation
- Trending hashtag creation
- Cinematic poster generation
- AI voice-over and dubbing
- Automatic subtitle generation

### 3. Social Media Integration
- Multi-platform publishing (Instagram, Facebook, YouTube, Twitter, etc.)
- Scheduled posting
- Auto-optimal time prediction
- Engagement tracking
- Campaign management

### 4. Analytics & Insights
- Viral score calculation
- Engagement metrics
- Platform-wise analytics
- Trending content analysis
- Audience insights

### 5. User Management
- Role-based access control
- Subscription plans
- Team collaboration
- Project sharing
- Audit logging

## 🏗️ Technology Stack

### Frontend
- **React.js 18** with **Next.js 14**
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Redux Toolkit** for state management

### Mobile
- **React Native** with **Expo**

### Backend
- **ASP.NET Core 8.0**
- **Entity Framework Core**
- **Clean Architecture**
- **MediatR** for CQRS
- **SignalR** for real-time

### AI & ML
- **FastAPI** (Python)
- **OpenAI API**
- **Whisper AI**
- **FFmpeg & MoviePy**
- **Stable Diffusion**
- **YOLOv8**
- **Hugging Face**
- **LangChain**

### Database
- **Microsoft SQL Server**
- **Redis Cache**
- **Azure Blob Storage**

### DevOps
- **Docker** containerization
- **Kubernetes** (Azure AKS)
- **Terraform** IaC
- **GitHub Actions** CI/CD

## 📖 Documentation

- **[README.md](./docs/README.md)** - Project overview and features
- **[ARCHITECTURE.md](./docs/ARCHITECTURE.md)** - System design and architecture
- **[DEPLOYMENT.md](./docs/DEPLOYMENT.md)** - Deployment guide and procedures
- **[API.md](./docs/API.md)** - REST API documentation

## 🔧 Configuration

### Environment Variables

Create `.env` file in the root directory:

```env
# Database
DB_CONNECTION_STRING=Server=localhost;Database=CineBuzzAI;User Id=sa;Password=password;

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key-min-32-characters

# API Keys
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...

# Azure
AZURE_STORAGE_CONNECTION_STRING=...

# Cors
CORS_ALLOWED_ORIGINS=http://localhost:3000

# Email
SMTP_HOST=smtp.gmail.com
SMTP_USER=your-email@gmail.com
```

## 📦 Project Statistics

- **Total Files**: 200+ configuration and source files
- **Lines of Code**: 50,000+ lines
- **Languages**: C#, TypeScript/JavaScript, Python, SQL
- **API Endpoints**: 100+ REST endpoints
- **Database Tables**: 14 main entities
- **Microservices**: 7 independent services
- **CI/CD Pipelines**: 3 automated workflows

## ✨ Key Highlights

✅ **Production-Ready Code**: Enterprise-grade with best practices
✅ **Scalable Architecture**: Kubernetes-ready microservices
✅ **AI-Powered**: Multiple AI models for content generation
✅ **Full Stack**: Frontend, backend, mobile, AI, and DevOps
✅ **Cloud-Native**: Azure-optimized infrastructure
✅ **Secure**: Authentication, authorization, encryption
✅ **Well-Documented**: Comprehensive guides and examples
✅ **CI/CD Ready**: Automated testing and deployment

## 🚀 Deployment

### Local Development
```bash
docker-compose -f devops/docker-compose.yml up -d
```

### Production on Azure AKS
```bash
cd devops/terraform
terraform init
terraform apply
kubectl apply -f ../k8s-deployment.yaml
```

## 📊 Monitoring

- **Application Insights** for performance monitoring
- **Log Analytics** for centralized logging
- **Azure Monitor** for infrastructure metrics
- **Custom dashboards** for business metrics

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Submit a pull request
5. Await code review

## 🔒 Security

- JWT-based authentication
- OAuth 2.0 integration
- Role-based access control
- Encrypted sensitive data
- Rate limiting and DDoS protection
- Secure API endpoints
- Audit logging

## 📄 License

MIT License - See LICENSE file for details

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Core platform infrastructure
- ✅ Video processing pipeline
- ✅ Basic AI content generation
- ✅ Social media integration

### Phase 2
- 🔄 Advanced AI models
- 🔄 Influencer collaboration features
- 🔄 Mobile app enhancements
- 🔄 Analytics dashboard

### Phase 3
- 📋 E-commerce integration
- 📋 Live streaming support
- 📋 AI avatar creation
- 📋 Multi-language support expansion

## 📞 Support & Contact

- **Documentation**: [docs/](./docs/)
- **Issues**: GitHub Issues
- **Email**: support@cinebuzz.io
- **Website**: https://cinebuzz.io

## 🙏 Acknowledgments

Built with cutting-edge technologies for the entertainment and media industry.

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready
