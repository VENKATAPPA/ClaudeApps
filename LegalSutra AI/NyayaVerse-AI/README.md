# NyayaVerse AI — Indian Legal Intelligence Platform

> **न्यायवर्स एआई** — Empowering Indian Justice with Artificial Intelligence

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![.NET 9](https://img.shields.io/badge/.NET-9.0-purple.svg)](https://dotnet.microsoft.com)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org)
[![Azure](https://img.shields.io/badge/Cloud-Azure-0078D4.svg)](https://azure.microsoft.com)

---

## Overview

NyayaVerse AI is an enterprise-grade, cloud-native AI-powered Legal Intelligence Platform designed specifically for the Indian judiciary ecosystem. It serves Judges, Lawyers, Law Firms, Legal Researchers, Government Departments, and Citizens.

## Architecture

```
NyayaVerse AI — Microservices Architecture
├── API Gateway (YARP)
├── Identity Service          — JWT/OAuth2/RBAC
├── User Management Service   — Lawyers, Judges, Citizens
├── Legal Search Service      — Semantic + Hybrid Search
├── AI Reasoning Service      — GPT-4o Case Analysis
├── OCR Service               — Document Extraction
├── Judgment Analysis Service — Precedent Analysis
├── Notification Service      — Push/Email/SMS
├── Analytics Service         — Courts & Case Trends
├── Audit Service             — Compliance Logging
├── AI Chat Service           — RAG Legal Assistant
├── Document Service          — Azure Blob + AI
└── Court Integration Service — eCourts API
```

## Technology Stack

| Layer        | Technology                                              |
|-------------|--------------------------------------------------------|
| Frontend     | Next.js 14, React 18, TypeScript, TailwindCSS, MUI    |
| Mobile       | React Native, Expo SDK 50                             |
| Backend      | ASP.NET Core 9, Clean Architecture, CQRS, MediatR    |
| Databases    | SQL Server, Redis, Neo4j, Qdrant                      |
| AI/ML        | Azure OpenAI GPT-4o, LangChain, LlamaIndex, Legal-BERT|
| Cloud        | Azure AKS, Azure Blob, Azure AI Search, Azure Monitor |
| DevOps       | Docker, Kubernetes, Helm, Terraform, GitHub Actions   |
| Monitoring   | Prometheus, Grafana, OpenTelemetry, App Insights      |

## Features

### AI Legal Assistant
- Legal Q&A, Constitution & Bare Act explanations
- IPC/BNS lookup, FIR guidance
- Legal notice & bail application drafting
- Contract generation, case law suggestions
- Multilingual support (22 Indian languages)
- Voice assistant with Azure Speech Services

### AI Case Analysis Engine
- Upload FIR, Petition, Judgment, Contracts, Affidavits
- Winning/Bail/Settlement probability scores
- Constitutional conflict detection
- Similar judgment retrieval
- Risk factor analysis

### Constitution & Law Search
- Full Constitution of India indexed
- India Code Acts semantic search
- Supreme Court & High Court judgments
- Landmark judgment analysis
- Amendment comparison

### Judgment Analysis
- PDF upload with OCR extraction
- AI summarization and precedent analysis
- Contradiction detection across judgments

### Legal Knowledge Graph
- Neo4j relationships: Cases ↔ Judges ↔ Laws ↔ Courts

### Admin Portal
- Lawyer/Judge verification
- AI moderation and dataset upload
- Audit logs and AI usage monitoring

## Quick Start

### Prerequisites
- Docker Desktop 24+
- .NET 9 SDK
- Node.js 20+
- Python 3.11+

### Development

```bash
# Clone repository
git clone https://github.com/your-org/nyayaverse-ai.git
cd nyayaverse-ai

# Start all services
docker compose up -d

# Frontend
cd src/frontend/nyayaverse-web
npm install && npm run dev

# Mobile
cd src/mobile/nyayaverse-mobile
npm install && npx expo start
```

### Production Deployment

```bash
# Infrastructure
cd infrastructure/terraform
terraform init && terraform apply

# Deploy to AKS
cd infrastructure/helm
helm upgrade --install nyayaverse ./nyayaverse -n nyayaverse --create-namespace
```

## Project Structure

```
NyayaVerse-AI/
├── src/
│   ├── backend/          — .NET 9 Microservices
│   ├── frontend/         — Next.js 14 Web App
│   ├── mobile/           — React Native Expo App
│   └── ai/               — Python AI Pipelines
├── database/             — SQL Scripts & Migrations
├── infrastructure/       — Docker, K8s, Helm, Terraform
├── devops/               — CI/CD Pipelines
└── docs/                 — Architecture & API Docs
```

## Compliance

- DPDP Act (Digital Personal Data Protection Act 2023)
- IT Act 2000
- Indian Judiciary Compliance
- WCAG 2.1 Accessibility

## License

MIT License — See [LICENSE](LICENSE) for details.

---

*Built with ❤️ for Indian Justice*
