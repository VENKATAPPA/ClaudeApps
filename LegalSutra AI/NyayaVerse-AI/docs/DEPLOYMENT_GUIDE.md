# NyayaVerse AI — Deployment Guide

## Overview

This guide walks through a full production deployment of NyayaVerse AI on Azure Kubernetes Service (AKS).

**Time estimate:** First-time deployment ~2 hours | CI/CD deploy ~10 minutes

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Azure CLI | ≥ 2.55 | Azure resource management |
| Terraform | ≥ 1.6 | Infrastructure provisioning |
| kubectl | ≥ 1.29 | Kubernetes management |
| Helm | ≥ 3.14 | Chart deployment |
| Docker | ≥ 24 | Image building |
| Node.js | ≥ 20 | Frontend builds |
| .NET SDK | 9.0 | Backend builds |
| Python | 3.11 | RAG pipeline |

---

## Step 1 — Bootstrap Terraform State Storage

Before applying Terraform, create the state storage manually:

```bash
# Login to Azure
az login
az account set --subscription "<your-subscription-id>"

# Create resource group for Terraform state
az group create --name nyayaverse-tfstate-rg --location "Central India"

# Create storage account (must be globally unique)
az storage account create \
  --name nyayaverseTfState \
  --resource-group nyayaverse-tfstate-rg \
  --sku Standard_LRS \
  --kind StorageV2

# Create blob container
az storage container create \
  --name tfstate \
  --account-name nyayaverseTfState

# Get the access key (used in Terraform init)
az storage account keys list \
  --account-name nyayaverseTfState \
  --query "[0].value" -o tsv
```

---

## Step 2 — Provision Infrastructure with Terraform

```bash
cd infrastructure/terraform

# Copy and fill in values
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your subscription ID, tenant ID, passwords

# Initialize Terraform
terraform init \
  -backend-config="access_key=<storage-access-key-from-step-1>"

# Preview changes
terraform plan

# Apply (creates AKS, ACR, Azure SQL, Key Vault, Storage, AI services)
terraform apply
```

**Resources created (~15 minutes):**
- `nyayaverse-production-rg` — main resource group
- `nyayaverse-production-aks` — AKS cluster (system + AI node pools)
- `nyayaverseproductionacr` — Azure Container Registry (Premium)
- `nyayaverse-production-sql-*` — Azure SQL Server + 8 databases
- `nyayaverse-production-kv` — Azure Key Vault (Premium)
- `nyayaverse-production-openai` — Azure OpenAI (gpt-4o + embedding)
- `nyayaverse-production-docint` — Azure Form Recognizer
- `nyayaverse-production-law` — Log Analytics Workspace
- `nyayaverse-production-grafana` — Azure Managed Grafana

---

## Step 3 — Configure kubectl

```bash
# Get AKS credentials
az aks get-credentials \
  --resource-group nyayaverse-production-rg \
  --name nyayaverse-production-aks

# Verify cluster access
kubectl get nodes
```

---

## Step 4 — Install Cluster Prerequisites

```bash
# Install NGINX Ingress Controller
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update
helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx \
  --create-namespace \
  --set controller.replicaCount=2

# Install cert-manager (for TLS)
helm repo add jetstack https://charts.jetstack.io
helm upgrade --install cert-manager jetstack/cert-manager \
  --namespace cert-manager \
  --create-namespace \
  --set installCRDs=true

# Create Let's Encrypt ClusterIssuer
kubectl apply -f - <<EOF
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: platform@nyayaverse.in
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
      - http01:
          ingress:
            class: nginx
EOF

# Install Azure Key Vault CSI Driver
helm repo add csi-secrets-store-provider-azure \
  https://azure.github.io/secrets-store-csi-driver-provider-azure/charts
helm upgrade --install azure-csi csi-secrets-store-provider-azure/csi-secrets-store-provider-azure \
  --namespace kube-system
```

---

## Step 5 — Build and Push Docker Images

```bash
# Get ACR login server
ACR=$(terraform -chdir=infrastructure/terraform output -raw acr_login_server)
az acr login --name ${ACR%%.*}

# Build & push all services
SERVICES=(
  "src/backend/ApiGateway/NyayaVerse.ApiGateway:api-gateway"
  "src/backend/services/NyayaVerse.IdentityService:identity-service"
  "src/backend/services/NyayaVerse.AIChatService:ai-chat-service"
  "src/backend/services/NyayaVerse.AIReasoningService:ai-reasoning-service"
  "src/backend/services/NyayaVerse.LegalSearchService:legal-search-service"
  "src/backend/services/NyayaVerse.OCRService:ocr-service"
  "src/backend/services/NyayaVerse.AnalyticsService:analytics-service"
  "src/backend/services/NyayaVerse.NotificationService:notification-service"
  "src/backend/services/NyayaVerse.DocumentService:document-service"
  "src/ai/rag_pipeline:rag-pipeline"
  "src/frontend/nyayaverse-web:nyayaverse-web"
)

TAG=$(git rev-parse --short HEAD)

for entry in "${SERVICES[@]}"; do
  ctx="${entry%%:*}"
  img="${entry##*:}"
  echo "Building $img..."
  docker build -t "$ACR/$img:$TAG" -t "$ACR/$img:latest" "$ctx"
  docker push "$ACR/$img:$TAG"
  docker push "$ACR/$img:latest"
done
```

---

## Step 6 — Deploy via Helm

```bash
# Get Key Vault name from Terraform outputs
KV_NAME=$(terraform -chdir=infrastructure/terraform output -raw key_vault_name)
TENANT_ID=$(az account show --query tenantId -o tsv)
OPENAI_ENDPOINT=$(terraform -chdir=infrastructure/terraform output -raw openai_endpoint)
FR_ENDPOINT=$(terraform -chdir=infrastructure/terraform output -raw form_recognizer_endpoint)

# Add Bitnami repo and build chart dependencies
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
helm dependency build infrastructure/helm/nyayaverse

# Deploy!
helm upgrade --install nyayaverse infrastructure/helm/nyayaverse \
  --namespace nyayaverse \
  --create-namespace \
  --atomic \
  --timeout 15m \
  --set global.imageTag=$TAG \
  --set global.imageRegistry=$ACR \
  --set azure.keyVault.name=$KV_NAME \
  --set azure.keyVault.tenantId=$TENANT_ID \
  --set azure.openai.endpoint=$OPENAI_ENDPOINT \
  --set azure.formRecognizer.endpoint=$FR_ENDPOINT

# Verify deployment
kubectl get pods -n nyayaverse
kubectl get svc -n nyayaverse
kubectl get ingress -n nyayaverse
```

---

## Step 7 — Database Setup

```bash
# Get SQL server FQDN
SQL_FQDN=$(terraform -chdir=infrastructure/terraform output -raw sql_server_fqdn)

# Run schema migration scripts (requires sqlcmd or Azure Data Studio)
# Option A: From a pod inside the cluster
kubectl run sqlclient --image=mcr.microsoft.com/mssql-tools -it --restart=Never -- bash

# Option B: Using sqlcmd locally (if your IP is whitelisted)
for script in database/scripts/*.sql; do
  echo "Running $script..."
  sqlcmd -S $SQL_FQDN -U nyayaadmin -P "$SQL_PASSWORD" -i "$script"
done
```

---

## Step 8 — Seed Legal Data into Qdrant

```bash
# Port-forward RAG pipeline
kubectl port-forward svc/rag-pipeline 8000:8000 -n nyayaverse &

# Index the Constitution
curl -X POST http://localhost:8000/api/v1/index/constitution

# Index India Code (runs as background task, takes ~30 min)
curl -X POST http://localhost:8000/api/v1/index/india-code

# Verify collections
curl http://localhost:8000/api/v1/collections
```

---

## Step 9 — DNS Configuration

Point your domain to the ingress controller's external IP:

```bash
# Get external IP
EXTERNAL_IP=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
echo "Ingress IP: $EXTERNAL_IP"
```

Add DNS A records:
```
nyayaverse.in        A  <EXTERNAL_IP>
api.nyayaverse.in    A  <EXTERNAL_IP>
```

---

## Step 10 — Verify End-to-End

```bash
# Health checks
curl https://api.nyayaverse.in/health
curl https://api.nyayaverse.in/api/v1/identity/health
curl https://api.nyayaverse.in/api/v1/chat/health

# Test search
curl https://api.nyayaverse.in/api/v1/search?query=right+to+privacy

# Open UI
open https://nyayaverse.in
```

---

## CI/CD via GitHub Actions

Push to `main` branch triggers:
1. **Build & Push** — builds changed Docker images, pushes to ACR with SHA tag
2. **Deploy to Production** — Helm upgrade on AKS with new image tag
3. **E2E Tests** — Playwright smoke tests against production URL

Required GitHub Secrets:
```
AZURE_CREDENTIALS          # Service principal JSON from: az ad sp create-for-rbac
AZURE_SUBSCRIPTION_ID
AZURE_TENANT_ID
AZURE_CLIENT_ID
AZURE_CLIENT_SECRET
KEY_VAULT_NAME
AZURE_OPENAI_ENDPOINT
AZURE_FORM_RECOGNIZER_ENDPOINT
SQL_ADMIN_PASSWORD
TF_STATE_ACCESS_KEY
SENDGRID_API_KEY
SLACK_WEBHOOK_URL           # Optional: deployment notifications
```

Create service principal:
```bash
az ad sp create-for-rbac \
  --name "nyayaverse-github-actions" \
  --role "Contributor" \
  --scopes "/subscriptions/<subscription-id>" \
  --sdk-auth
```

---

## Monitoring

| Dashboard | URL |
|-----------|-----|
| Grafana | From `terraform output grafana_endpoint` |
| Azure Monitor | Azure Portal → nyayaverse-production-monitoring-rg |
| Application Insights | Azure Portal → nyayaverse-production-appinsights |
| Prometheus | `kubectl port-forward svc/prometheus 9090:9090 -n monitoring` |

---

## Rollback

```bash
# List Helm releases
helm history nyayaverse -n nyayaverse

# Rollback to previous revision
helm rollback nyayaverse -n nyayaverse

# Or roll back to specific revision
helm rollback nyayaverse 3 -n nyayaverse
```

---

## Cost Estimate (Monthly, Central India region)

| Resource | SKU | Est. Cost (INR) |
|---------|-----|-----------------|
| AKS (6 × D4s_v5 nodes) | Standard | ₹42,000 |
| Azure SQL (GP_Gen5_4 × 8 DBs) | General Purpose | ₹35,000 |
| Azure OpenAI (GPT-4o 100K TPM) | S0 | ₹28,000 |
| Azure Storage (GRS 1TB) | Standard | ₹3,500 |
| ACR (Premium) | Premium | ₹2,800 |
| Azure Key Vault (Premium) | Premium | ₹800 |
| Azure Form Recognizer | S0 | ₹4,200 |
| Log Analytics (50GB) | PerGB2018 | ₹3,000 |
| Grafana (Standard) | Standard | ₹2,100 |
| Load Balancer + Egress | — | ₹2,500 |
| **Total estimate** | | **~₹1,24,000/month** |

*Production workloads. Dev/staging environments will be significantly cheaper.*
