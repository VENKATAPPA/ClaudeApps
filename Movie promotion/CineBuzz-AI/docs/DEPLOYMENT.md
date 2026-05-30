# CineBuzz AI - Deployment Guide

## Prerequisites

- Azure Subscription
- Terraform 1.0+
- kubectl
- Docker Desktop
- Git

## Local Development Deployment

### 1. Start Services with Docker Compose

```bash
cd CineBuzz-AI
docker-compose -f devops/docker-compose.yml up -d
```

This starts:
- SQL Server Database (port 1433)
- Redis Cache (port 6379)
- Backend API (port 5000)
- Frontend (port 3000)
- AI Services (port 8000)

### 2. Initialize Database

```bash
# Connect to SQL Server container
docker exec -it cinebuzz-db /opt/mssql-tools/bin/sqlcmd \
  -S localhost \
  -U SA \
  -P "CineBuzz@123456" \
  -i /database/schema.sql
```

### 3. Access Services

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **AI Services**: http://localhost:8000
- **API Documentation**: http://localhost:5000/swagger

## Production Deployment on Azure AKS

### 1. Setup Infrastructure with Terraform

```bash
cd devops/terraform

# Initialize Terraform
terraform init

# Create terraform.tfvars
cat > terraform.tfvars << EOF
db_admin_username = "sqladmin"
db_admin_password = "YourSecurePassword123!"
EOF

# Plan and apply
terraform plan -out=plan.tfplan
terraform apply plan.tfplan
```

### 2. Configure kubectl

```bash
# Get AKS credentials
az aks get-credentials \
  --resource-group cinebuzz-rg \
  --name cinebuzz-aks

# Verify connection
kubectl cluster-info
```

### 3. Deploy Applications

```bash
# Create namespace and secrets
kubectl create namespace cinebuzz-ai

# Create secrets
kubectl create secret generic cinebuzz-secrets \
  --from-literal=db-connection-string="your-connection-string" \
  --from-literal=jwt-secret="your-secret" \
  -n cinebuzz-ai

# Deploy from manifest
kubectl apply -f devops/k8s-deployment.yaml
```

### 4. Monitor Deployment

```bash
# Check pod status
kubectl get pods -n cinebuzz-ai

# View logs
kubectl logs -n cinebuzz-ai deployment/backend

# Get service endpoints
kubectl get services -n cinebuzz-ai
```

## CI/CD with GitHub Actions

### 1. Configure Secrets in GitHub

Add these secrets to your GitHub repository:

- `DOCKER_USERNAME`: Docker Hub username
- `DOCKER_PASSWORD`: Docker Hub access token
- `AZURE_CREDENTIALS`: Azure service principal JSON
- `AZURE_SUBSCRIPTION_ID`: Your Azure subscription ID

### 2. GitHub Action Workflows

Workflows automatically trigger on:
- Push to `main` or `develop` branches
- Changes to relevant service directories
- Pull requests

### 3. Manual Trigger

```bash
# Trigger workflow manually
gh workflow run backend-ci-cd.yml --ref main
```

## Scaling & Auto-scaling

### Horizontal Pod Autoscaler (HPA)

HPA is configured to automatically scale:
- Backend: 3-10 replicas based on CPU/memory
- Frontend: 3-10 replicas based on CPU

Monitor HPA status:
```bash
kubectl get hpa -n cinebuzz-ai
```

### Vertical Pod Autoscaler

For automatic resource optimization:
```bash
kubectl apply -f https://github.com/kubernetes/autoscaler/releases/download/vertical-pod-autoscaler-0.14.0/vpa-v0.14.0.yaml
```

## Database Backup & Recovery

### Automated Backups

Azure SQL automatically backs up:
- Full backups: weekly
- Differential: daily
- Transaction logs: every 5 minutes

### Manual Backup

```bash
az sql db export \
  --resource-group cinebuzz-rg \
  --server cinebuzz-sqlserver \
  --name CineBuzzAI \
  --admin-user sqladmin \
  --admin-password "YourPassword" \
  --storage-key-type SharedAccessKey \
  --storage-key "SAS-key" \
  --storage-uri "https://storageaccount.blob.core.windows.net/backups/backup.bacpac"
```

## Monitoring & Logging

### Application Insights

View metrics:
```bash
az monitor metrics list \
  --resource-group cinebuzz-rg \
  --resource-type "Microsoft.Insights/components" \
  --resource cinebuzz-aks-insights
```

### Log Analytics

```bash
# Query logs
az monitor log-analytics query \
  --workspace cinebuzz-aks-logs \
  --analytics-query "ContainerLog | limit 100"
```

### View Logs in Real-time

```bash
# Backend logs
kubectl logs -f deployment/backend -n cinebuzz-ai

# AI Services logs
kubectl logs -f deployment/ai-services -n cinebuzz-ai

# All services
kubectl logs -f --all-containers=true -n cinebuzz-ai
```

## Troubleshooting

### Pod Not Starting

```bash
# Describe pod for events
kubectl describe pod <pod-name> -n cinebuzz-ai

# Check resource limits
kubectl top pods -n cinebuzz-ai
```

### Database Connection Issues

```bash
# Test SQL Server connectivity
kubectl exec -it deployment/backend -n cinebuzz-ai -- \
  sqlcmd -S cinebuzz-sqlserver -U sa -P password -Q "SELECT 1"
```

### Check Service Endpoints

```bash
# Get all services
kubectl get svc -n cinebuzz-ai

# Test internal connectivity
kubectl run -it --rm debug --image=mcr.microsoft.com/azure-cli --restart=Never -- \
  curl http://backend:5000/health
```

## Rollback Deployment

```bash
# View rollout history
kubectl rollout history deployment/backend -n cinebuzz-ai

# Rollback to previous version
kubectl rollout undo deployment/backend -n cinebuzz-ai

# Rollback to specific revision
kubectl rollout undo deployment/backend -n cinebuzz-ai --to-revision=2
```

## Cost Optimization

### Recommendations

1. **Spot Instances**: Use Azure Spot VMs for non-critical workloads
2. **Reserved Instances**: For production databases
3. **CDN Caching**: Configure aggressive cache policies
4. **Storage Tiers**: Archive old data to cool storage
5. **Pod Resource Limits**: Proper sizing prevents waste

### Cost Estimation

```bash
# Estimate costs
az costmanagement export \
  --resource-group cinebuzz-rg \
  --timeframe MonthToDate
```

## Security Hardening

### Network Security

```bash
# Create Network Security Group
az network nsg create \
  --resource-group cinebuzz-rg \
  --name cinebuzz-nsg

# Add firewall rules
az network nsg rule create \
  --resource-group cinebuzz-rg \
  --nsg-name cinebuzz-nsg \
  --name AllowHTTPS \
  --priority 100 \
  --direction Inbound \
  --access Allow \
  --protocol Tcp \
  --source-address-prefixes '*' \
  --destination-port-ranges 443
```

### Secret Management

```bash
# Use Azure Key Vault for secrets
az keyvault secret set \
  --vault-name cinebuzz-vault \
  --name db-password \
  --value "your-password"
```

## Maintenance

### Cluster Upgrades

```bash
# Check available versions
az aks get-upgrades \
  --resource-group cinebuzz-rg \
  --name cinebuzz-aks

# Upgrade cluster
az aks upgrade \
  --resource-group cinebuzz-rg \
  --name cinebuzz-aks \
  --kubernetes-version 1.27.0
```

### Node Pool Scaling

```bash
# Scale node pool
az aks scale \
  --resource-group cinebuzz-rg \
  --name cinebuzz-aks \
  --node-count 5
```

## Performance Tuning

### Database Optimization

```sql
-- Update database statistics
UPDATE STATISTICS [Users]
UPDATE STATISTICS [Projects]
UPDATE STATISTICS [VideoAssets]

-- Create missing indexes
CREATE NONCLUSTERED INDEX IX_Projects_Status ON [Projects]([Status])
CREATE NONCLUSTERED INDEX IX_AIJobs_CreatedAt ON [AIJobs]([CreatedAt])
```

### Redis Optimization

```bash
# Monitor Redis memory usage
redis-cli INFO memory

# Configure eviction policy
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

## Support

For deployment issues:
1. Check logs: `kubectl logs`
2. Review metrics in Application Insights
3. Check Azure status: https://status.azure.com
