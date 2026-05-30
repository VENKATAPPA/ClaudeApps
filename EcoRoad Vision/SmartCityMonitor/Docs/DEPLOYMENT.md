# Deployment Guide — SmartCity Road & Environmental Monitoring

## Prerequisites

| Tool | Min Version | Install |
|---|---|---|
| Azure CLI | 2.60+ | [docs.microsoft.com/cli/azure](https://docs.microsoft.com/cli/azure) |
| Docker Desktop | 4.x | [docker.com](https://docker.com) |
| kubectl | 1.28+ | bundled with Docker Desktop |
| Helm | 3.14+ | `winget install Helm.Helm` |
| Terraform | 1.7+ | `winget install Hashicorp.Terraform` |
| .NET SDK | 8.0 | `winget install Microsoft.DotNet.SDK.8` |
| Node.js | 20 LTS | `winget install OpenJS.NodeJS.LTS` |
| Python | 3.11 | `winget install Python.Python.3.11` |

---

## Local Development

### 1. Clone and configure environment

```bash
git clone https://github.com/your-org/smartcity-monitor.git
cd SmartCityMonitor
cp .env.example .env.local
# Edit .env.local with your local settings
```

### 2. Start all services with Docker Compose

```bash
docker compose --env-file .env.local up -d
```

Services started:
| Container | Port | Purpose |
|---|---|---|
| `sqlserver` | 1433 | SQL Server 2022 |
| `dbup` | — | Runs DB migrations on startup |
| `api` | 5000 | ASP.NET Core API |
| `ai-service` | 8000 | Python FastAPI + YOLOv8 |
| `public-portal` | 3000 | React public portal |
| `admin-portal` | 3001 | React admin portal |
| `redis` | 6379 | Redis (SignalR backplane) |
| `azurite` | 10000–10002 | Azure Blob/Queue emulator |
| `seq` | 5341/8081 | Structured log viewer |

### 3. Access local services

| Service | URL |
|---|---|
| Public Portal | http://localhost:3000 |
| Admin Portal | http://localhost:3001 |
| API (Swagger) | http://localhost:5000/swagger |
| AI Service | http://localhost:8000/docs |
| Seq Logs | http://localhost:8081 |

### 4. Demo credentials

| Email | Password | Role |
|---|---|---|
| admin@smartcity.gov | Admin@123 | Admin |
| supervisor@smartcity.gov | Supervisor@123 | Supervisor |
| citizen@smartcity.gov | Citizen@123 | Citizen |

---

## Cloud Deployment (Azure)

### Option A: One-click script (recommended)

**Windows (PowerShell):**
```powershell
cd DevOps/DeploymentScripts
.\deploy.ps1 -Environment staging
```

**Linux / macOS:**
```bash
cd DevOps/DeploymentScripts
chmod +x deploy.sh
./deploy.sh --environment staging
```

The script will:
1. Check prerequisites (az, docker, kubectl, helm, terraform)
2. Verify Azure login
3. Load `.env.staging` configuration
4. Run Terraform to provision infrastructure (with confirmation prompt)
5. Login to ACR and build/push all Docker images
6. Configure kubectl context for AKS
7. Run database migrations via a Kubernetes Job
8. Deploy with Helm (`helm upgrade --install`)
9. Run post-deployment health checks

**Skip steps you've already done:**
```powershell
.\deploy.ps1 -Environment staging -SkipInfra -SkipBuild
./deploy.sh --environment staging --skip-infra --skip-build
```

---

### Option B: Manual step-by-step

#### Step 1 — Provision infrastructure
```bash
cd Infrastructure/Terraform
terraform init
terraform workspace new staging
terraform plan -var="environment=staging" -out=tfplan
terraform apply tfplan
```

#### Step 2 — Build and push images
```bash
ACR_NAME=$(terraform output -raw acr_name)
az acr login --name $ACR_NAME
IMAGE_TAG=$(git rev-parse --short HEAD)-$(date +%Y%m%d%H%M%S)

# API
docker build -f DevOps/Docker/Dockerfile.api \
  -t $ACR_NAME.azurecr.io/smartcity-api:$IMAGE_TAG .
docker push $ACR_NAME.azurecr.io/smartcity-api:$IMAGE_TAG
```

#### Step 3 — Configure kubectl
```bash
az aks get-credentials \
  --resource-group smartcity-rg-staging \
  --name smartcity-aks-staging
```

#### Step 4 — Create Kubernetes secrets
```bash
kubectl create secret generic smartcity-api-secrets \
  --from-literal=ConnectionStrings__DefaultConnection="Server=..." \
  --from-literal=Jwt__SecretKey="your-secret-key" \
  --from-literal=Azure__BlobStorage__ConnectionString="DefaultEndpointsProtocol=..." \
  --namespace=smartcity \
  --dry-run=client -o yaml | kubectl apply -f -
```

#### Step 5 — Run DB migrations
```bash
kubectl run dbup-migration \
  --image=$ACR_NAME.azurecr.io/smartcity-dbup:$IMAGE_TAG \
  --restart=Never \
  --env="ConnectionStrings__DefaultConnection=Server=..." \
  --namespace=smartcity
kubectl wait pod/dbup-migration --for=condition=Ready=false --timeout=300s -n smartcity
kubectl logs dbup-migration -n smartcity
kubectl delete pod/dbup-migration -n smartcity
```

#### Step 6 — Helm deploy
```bash
helm upgrade --install smartcity DevOps/HelmCharts/smartcity \
  --namespace smartcity \
  --set global.imageTag=$IMAGE_TAG \
  --set global.acrName=$ACR_NAME \
  --set environment=staging \
  --wait --timeout 10m
```

---

## CI/CD Pipelines

### GitHub Actions
File: [`DevOps/GitHubActions/ci-cd.yml`](../DevOps/GitHubActions/ci-cd.yml)

Required GitHub secrets:
| Secret | Description |
|---|---|
| `AZURE_CREDENTIALS` | `az ad sp create-for-rbac --sdk-auth` output |
| `AZURE_CREDENTIALS_PROD` | Production service principal |
| `DB_CONNECTION_STRING` | SQL Server connection string |
| `SLACK_WEBHOOK` | Slack incoming webhook for prod deploy notifications |

Required GitHub vars:
| Variable | Example |
|---|---|
| `ACR_NAME` | `smartcityacr` |
| `AKS_CLUSTER_NAME` | `smartcity-aks-staging` |
| `AZURE_RESOURCE_GROUP` | `smartcity-rg-staging` |
| `AKS_CLUSTER_NAME_PROD` | `smartcity-aks-prod` |
| `AZURE_RESOURCE_GROUP_PROD` | `smartcity-rg-prod` |

### Azure DevOps
File: [`DevOps/AzurePipelines/azure-pipelines.yml`](../DevOps/AzurePipelines/azure-pipelines.yml)

Required pipeline variables:
- `ACR_NAME`, `AKS_CLUSTER_NAME`, `AZURE_RESOURCE_GROUP`
- `AZURE_SERVICE_CONNECTION` (Azure Resource Manager service connection)
- `AZURE_SERVICE_CONNECTION_PROD`
- `DB_CONNECTION_STRING` (secret)

---

## Rollback

```bash
# View Helm release history
helm history smartcity -n smartcity

# Roll back to previous revision
helm rollback smartcity -n smartcity

# Roll back to specific revision
helm rollback smartcity 3 -n smartcity
```

---

## Scaling

```bash
# Scale API pods manually
kubectl scale deployment smartcity-api --replicas=5 -n smartcity

# Update HPA limits via Helm
helm upgrade smartcity DevOps/HelmCharts/smartcity \
  --reuse-values \
  --set autoscaling.api.maxReplicas=15
```

---

## Monitoring

| Service | URL | Purpose |
|---|---|---|
| App Insights | Azure Portal → Application Insights | Traces, requests, exceptions |
| Log Analytics | Azure Portal → Log Analytics Workspace | Aggregate logs |
| Seq (local) | http://localhost:8081 | Structured log viewer |
| K8s dashboard | `kubectl proxy` | Cluster overview |

**Useful kubectl commands:**
```bash
# Get all pods
kubectl get pods -n smartcity

# Stream API logs
kubectl logs -f deployment/smartcity-api -n smartcity

# Check events for a failing pod
kubectl describe pod <pod-name> -n smartcity

# Exec into API container
kubectl exec -it deployment/smartcity-api -n smartcity -- /bin/sh
```
