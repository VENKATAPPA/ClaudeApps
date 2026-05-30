<#
.SYNOPSIS
    One-click deployment script for SmartCity Road & Environmental Monitoring Platform.

.DESCRIPTION
    Provisions Azure infrastructure (Terraform), builds Docker images, pushes to ACR,
    runs database migrations, and deploys to AKS using Helm.

.PARAMETER Environment
    Target environment: staging or production. Default: staging

.PARAMETER ImageTag
    Docker image tag to deploy. Default: git short SHA + timestamp

.PARAMETER SkipInfra
    Skip Terraform infrastructure provisioning.

.PARAMETER SkipBuild
    Skip Docker image build and push.

.PARAMETER SkipMigrations
    Skip database migrations.

.PARAMETER TerraformDir
    Path to Terraform directory. Default: ../Infrastructure/Terraform

.PARAMETER HelmDir
    Path to Helm chart directory. Default: ../HelmCharts/smartcity

.EXAMPLE
    .\deploy.ps1 -Environment staging
    .\deploy.ps1 -Environment production -SkipInfra -ImageTag "abc1234-20240101120000"
#>

[CmdletBinding()]
param(
    [ValidateSet('staging', 'production')]
    [string]$Environment = 'staging',

    [string]$ImageTag = '',

    [switch]$SkipInfra,
    [switch]$SkipBuild,
    [switch]$SkipMigrations,

    [string]$TerraformDir = (Join-Path $PSScriptRoot '..\..\Infrastructure\Terraform'),
    [string]$HelmDir      = (Join-Path $PSScriptRoot '..\HelmCharts\smartcity')
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# ── Colour helpers ────────────────────────────────────────────────────────────
function Write-Step   { param([string]$m) Write-Host "`n▶ $m" -ForegroundColor Cyan }
function Write-OK     { param([string]$m) Write-Host "  ✓ $m" -ForegroundColor Green }
function Write-Warn   { param([string]$m) Write-Host "  ⚠ $m" -ForegroundColor Yellow }
function Write-Fail   { param([string]$m) Write-Host "  ✗ $m" -ForegroundColor Red; exit 1 }

# ── Banner ────────────────────────────────────────────────────────────────────
Write-Host @"
╔══════════════════════════════════════════════════════╗
║   SmartCity Road & Environmental Monitoring          ║
║   One-Click Deployment Script (PowerShell)           ║
╚══════════════════════════════════════════════════════╝
"@ -ForegroundColor Magenta
Write-Host "  Environment : $Environment"
Write-Host "  Time        : $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Write-Host "  Script root : $PSScriptRoot"

# ── Prereq checks ─────────────────────────────────────────────────────────────
Write-Step "Checking prerequisites"

foreach ($tool in @('az', 'docker', 'kubectl', 'helm', 'terraform')) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
        Write-Fail "$tool not found in PATH. Please install it first."
    }
    Write-OK "$tool found"
}

# ── Azure login check ─────────────────────────────────────────────────────────
Write-Step "Verifying Azure login"
$account = az account show --query 'id' -o tsv 2>$null
if (-not $account) {
    Write-Warn "Not logged in to Azure. Running 'az login'..."
    az login
    $account = az account show --query 'id' -o tsv
}
Write-OK "Subscription: $account"

# ── Load environment variables ────────────────────────────────────────────────
Write-Step "Loading environment configuration"
$envFile = Join-Path $PSScriptRoot "..\..\\.env.$Environment"
if (-not (Test-Path $envFile)) {
    $envFile = Join-Path $PSScriptRoot "..\..\.env.example"
    Write-Warn ".env.$Environment not found — using .env.example as template"
}

if (Test-Path $envFile) {
    Get-Content $envFile | Where-Object { $_ -match '^\s*[^#].*=.*' } | ForEach-Object {
        $parts = $_ -split '=', 2
        if ($parts.Count -eq 2) {
            $key   = $parts[0].Trim()
            $value = $parts[1].Trim().Trim('"')
            if (-not [System.Environment]::GetEnvironmentVariable($key)) {
                [System.Environment]::SetEnvironmentVariable($key, $value, 'Process')
            }
        }
    }
    Write-OK "Environment variables loaded"
}

# Resolve required vars
$ACR_NAME      = $env:ACR_NAME
$RESOURCE_GROUP = $env:AZURE_RESOURCE_GROUP
$AKS_CLUSTER   = $env:AKS_CLUSTER_NAME
$NAMESPACE     = 'smartcity'

if (-not $ACR_NAME -or -not $RESOURCE_GROUP -or -not $AKS_CLUSTER) {
    Write-Fail "Missing required env vars: ACR_NAME, AZURE_RESOURCE_GROUP, AKS_CLUSTER_NAME. Check .env.$Environment"
}

# ── Image tag ─────────────────────────────────────────────────────────────────
if (-not $ImageTag) {
    $shortSha = (git rev-parse --short HEAD 2>$null)
    if (-not $shortSha) { $shortSha = 'latest' }
    $ts = Get-Date -Format 'yyyyMMddHHmmss'
    $ImageTag = "$shortSha-$ts"
}
Write-OK "Image tag: $ImageTag"

# ── Step 1: Terraform ─────────────────────────────────────────────────────────
if (-not $SkipInfra) {
    Write-Step "Provisioning Azure infrastructure with Terraform"

    Push-Location $TerraformDir
    try {
        terraform init -upgrade
        terraform workspace select $Environment 2>$null
        if ($LASTEXITCODE -ne 0) {
            terraform workspace new $Environment
        }

        terraform plan -var "environment=$Environment" -out=tfplan
        Write-Host ""
        $confirm = Read-Host "  Apply Terraform plan? [y/N]"
        if ($confirm -match '^[Yy]') {
            terraform apply tfplan
            Write-OK "Infrastructure provisioned"
        } else {
            Write-Warn "Terraform apply skipped by user"
        }
    } finally {
        Pop-Location
    }
} else {
    Write-Warn "Skipping infrastructure provisioning (--SkipInfra)"
}

# ── Step 2: ACR login ─────────────────────────────────────────────────────────
Write-Step "Logging in to Azure Container Registry ($ACR_NAME)"
az acr login --name $ACR_NAME
Write-OK "ACR login successful"

# ── Step 3: Build & Push images ───────────────────────────────────────────────
if (-not $SkipBuild) {
    Write-Step "Building and pushing Docker images"
    $repoRoot = Join-Path $PSScriptRoot '..\..'

    # API
    Write-Host "  Building smartcity-api..."
    docker build -f (Join-Path $repoRoot 'DevOps\Docker\Dockerfile.api') `
        -t "${ACR_NAME}.azurecr.io/smartcity-api:${ImageTag}" `
        -t "${ACR_NAME}.azurecr.io/smartcity-api:latest" `
        $repoRoot
    docker push "${ACR_NAME}.azurecr.io/smartcity-api:${ImageTag}"
    docker push "${ACR_NAME}.azurecr.io/smartcity-api:latest"
    Write-OK "smartcity-api pushed"

    # AI
    Write-Host "  Building smartcity-ai..."
    docker build -f (Join-Path $repoRoot 'Backend\SmartCity.AI\Dockerfile') `
        -t "${ACR_NAME}.azurecr.io/smartcity-ai:${ImageTag}" `
        -t "${ACR_NAME}.azurecr.io/smartcity-ai:latest" `
        (Join-Path $repoRoot 'Backend\SmartCity.AI')
    docker push "${ACR_NAME}.azurecr.io/smartcity-ai:${ImageTag}"
    docker push "${ACR_NAME}.azurecr.io/smartcity-ai:latest"
    Write-OK "smartcity-ai pushed"

    # DbUp
    Write-Host "  Building smartcity-dbup..."
    docker build -f (Join-Path $repoRoot 'DevOps\Docker\Dockerfile.dbup') `
        -t "${ACR_NAME}.azurecr.io/smartcity-dbup:${ImageTag}" `
        -t "${ACR_NAME}.azurecr.io/smartcity-dbup:latest" `
        (Join-Path $repoRoot 'Database\SmartCity.DbUp')
    docker push "${ACR_NAME}.azurecr.io/smartcity-dbup:${ImageTag}"
    Write-OK "smartcity-dbup pushed"

    # Portals
    foreach ($portal in @(@{Name='PublicPortal';Slug='smartcity-public-portal'}, @{Name='AdminPortal';Slug='smartcity-admin-portal'})) {
        Write-Host "  Building $($portal.Slug)..."
        docker build -f (Join-Path $repoRoot 'DevOps\Docker\Dockerfile.portal') `
            -t "${ACR_NAME}.azurecr.io/$($portal.Slug):${ImageTag}" `
            -t "${ACR_NAME}.azurecr.io/$($portal.Slug):latest" `
            (Join-Path $repoRoot $portal.Name)
        docker push "${ACR_NAME}.azurecr.io/$($portal.Slug):${ImageTag}"
        Write-OK "$($portal.Slug) pushed"
    }
} else {
    Write-Warn "Skipping image build (--SkipBuild)"
}

# ── Step 4: AKS context ───────────────────────────────────────────────────────
Write-Step "Configuring kubectl for AKS ($AKS_CLUSTER)"

if ($Environment -eq 'production') {
    $prodRG      = $env:AZURE_RESOURCE_GROUP_PROD ?? $RESOURCE_GROUP
    $prodCluster = $env:AKS_CLUSTER_NAME_PROD ?? $AKS_CLUSTER
    az aks get-credentials --resource-group $prodRG --name $prodCluster --overwrite-existing
} else {
    az aks get-credentials --resource-group $RESOURCE_GROUP --name $AKS_CLUSTER --overwrite-existing
}

kubectl config set-context --current --namespace=$NAMESPACE
Write-OK "kubectl configured"

# Ensure namespace exists
kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -
Write-OK "Namespace '$NAMESPACE' ready"

# ── Step 5: DB Migrations ─────────────────────────────────────────────────────
if (-not $SkipMigrations) {
    Write-Step "Running database migrations"

    $DB_SECRET = $env:DB_CONNECTION_STRING
    if (-not $DB_SECRET) {
        Write-Warn "DB_CONNECTION_STRING not set — using Kubernetes secret smartcity-api-secrets"
        $DB_SECRET = '$(kubectl get secret smartcity-api-secrets -n smartcity -o jsonpath=''{.data.ConnectionStrings__DefaultConnection}'' | base64 -d)'
    }

    # Delete any stale migration job
    kubectl delete job dbup-migration -n $NAMESPACE --ignore-not-found=true

    # Run migration pod
    kubectl run dbup-migration `
        "--image=${ACR_NAME}.azurecr.io/smartcity-dbup:${ImageTag}" `
        --restart=Never `
        "--env=ConnectionStrings__DefaultConnection=$DB_SECRET" `
        "--namespace=$NAMESPACE" `
        --image-pull-policy=Always

    Write-Host "  Waiting for migration to complete (timeout 5m)..."
    kubectl wait pod/dbup-migration --for=condition=Ready --timeout=60s -n $NAMESPACE 2>$null
    kubectl logs -f dbup-migration -n $NAMESPACE
    kubectl wait pod/dbup-migration --for=condition=Succeeded --timeout=300s -n $NAMESPACE

    $exitCode = kubectl get pod/dbup-migration -n $NAMESPACE -o jsonpath='{.status.containerStatuses[0].state.terminated.exitCode}'
    if ($exitCode -ne '0') {
        Write-Fail "DB migration failed (exit code $exitCode)"
    }
    kubectl delete pod/dbup-migration -n $NAMESPACE
    Write-OK "Database migrations completed"
} else {
    Write-Warn "Skipping migrations (--SkipMigrations)"
}

# ── Step 6: Helm deploy ───────────────────────────────────────────────────────
Write-Step "Deploying SmartCity to $Environment via Helm"

$helmArgs = @(
    'upgrade', '--install', 'smartcity', $HelmDir,
    '--namespace', $NAMESPACE,
    "--set", "global.imageTag=$ImageTag",
    "--set", "global.acrName=$ACR_NAME",
    "--set", "environment=$Environment",
    '--wait',
    '--timeout', '10m'
)

if ($Environment -eq 'production') {
    $helmArgs += @(
        '--set', 'replicaCount.api=5',
        '--set', 'replicaCount.portal=3',
        '--atomic',
        '--timeout', '15m'
    )
}

& helm @helmArgs

if ($LASTEXITCODE -ne 0) {
    Write-Fail "Helm deploy failed"
}
Write-OK "Helm deploy successful"

# ── Step 7: Health checks ─────────────────────────────────────────────────────
Write-Step "Running health checks"

foreach ($dep in @('smartcity-api', 'smartcity-ai', 'smartcity-portal', 'smartcity-admin')) {
    $result = kubectl rollout status deployment/$dep -n $NAMESPACE --timeout=120s 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-OK "$dep — healthy"
    } else {
        Write-Warn "$dep — $result"
    }
}

# API health endpoint
$apiHost = $env:API_HOST ?? "api.smartcity.gov"
try {
    $response = Invoke-WebRequest -Uri "https://$apiHost/health" -TimeoutSec 10 -UseBasicParsing
    Write-OK "API health check passed (HTTP $($response.StatusCode))"
} catch {
    Write-Warn "API health check via public URL failed (DNS may not resolve yet)"
}

# ── Summary ───────────────────────────────────────────────────────────────────
Write-Host @"

╔══════════════════════════════════════════════════════╗
║   Deployment Complete!                               ║
╚══════════════════════════════════════════════════════╝
  Environment : $Environment
  Image tag   : $ImageTag
  Namespace   : $NAMESPACE
  Portal      : https://portal.smartcity.gov
  Admin       : https://admin.smartcity.gov
  API Docs    : https://api.smartcity.gov/swagger
"@ -ForegroundColor Green
