#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# One-click deployment script for SmartCity Road & Environmental Monitoring
# Platform (Linux / macOS).
#
# Usage:
#   ./deploy.sh [OPTIONS]
#
# Options:
#   -e, --environment    staging | production  (default: staging)
#   -t, --tag            Docker image tag      (default: git-sha + timestamp)
#   --skip-infra         Skip Terraform provisioning
#   --skip-build         Skip Docker build/push
#   --skip-migrations    Skip database migrations
#   -h, --help           Show this help
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail
IFS=$'\n\t'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
TERRAFORM_DIR="$REPO_ROOT/Infrastructure/Terraform"
HELM_DIR="$REPO_ROOT/DevOps/HelmCharts/smartcity"
NAMESPACE="smartcity"

# ── Defaults ──────────────────────────────────────────────────────────────────
ENVIRONMENT="staging"
IMAGE_TAG=""
SKIP_INFRA=false
SKIP_BUILD=false
SKIP_MIGRATIONS=false

# ── Colour helpers ────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; MAGENTA='\033[0;35m'; NC='\033[0m'

step()  { echo -e "\n${CYAN}▶ $1${NC}"; }
ok()    { echo -e "  ${GREEN}✓ $1${NC}"; }
warn()  { echo -e "  ${YELLOW}⚠ $1${NC}"; }
fail()  { echo -e "  ${RED}✗ $1${NC}"; exit 1; }

# ── Argument parsing ──────────────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
    case "$1" in
        -e|--environment)  ENVIRONMENT="$2"; shift 2 ;;
        -t|--tag)          IMAGE_TAG="$2";   shift 2 ;;
        --skip-infra)      SKIP_INFRA=true;  shift   ;;
        --skip-build)      SKIP_BUILD=true;  shift   ;;
        --skip-migrations) SKIP_MIGRATIONS=true; shift ;;
        -h|--help)
            sed -n '2,20p' "$0"
            exit 0
            ;;
        *) fail "Unknown argument: $1" ;;
    esac
done

[[ "$ENVIRONMENT" =~ ^(staging|production)$ ]] \
    || fail "Invalid environment '$ENVIRONMENT'. Use staging or production."

# ── Banner ────────────────────────────────────────────────────────────────────
echo -e "${MAGENTA}
╔══════════════════════════════════════════════════════╗
║   SmartCity Road & Environmental Monitoring          ║
║   One-Click Deployment Script (Bash)                 ║
╚══════════════════════════════════════════════════════╝${NC}"
echo "  Environment : $ENVIRONMENT"
echo "  Time        : $(date '+%Y-%m-%d %H:%M:%S')"
echo "  Repo root   : $REPO_ROOT"

# ── Prereqs ───────────────────────────────────────────────────────────────────
step "Checking prerequisites"
for tool in az docker kubectl helm terraform; do
    command -v "$tool" &>/dev/null || fail "$tool not found in PATH."
    ok "$tool found"
done

# ── Azure login check ─────────────────────────────────────────────────────────
step "Verifying Azure login"
if ! az account show -o none 2>/dev/null; then
    warn "Not logged in — running 'az login'..."
    az login
fi
SUBSCRIPTION=$(az account show --query 'id' -o tsv)
ok "Subscription: $SUBSCRIPTION"

# ── Load .env ─────────────────────────────────────────────────────────────────
step "Loading environment configuration"
ENV_FILE="$REPO_ROOT/.env.$ENVIRONMENT"
[[ -f "$ENV_FILE" ]] || ENV_FILE="$REPO_ROOT/.env.example"
if [[ -f "$ENV_FILE" ]]; then
    set -o allexport
    # shellcheck disable=SC1090
    source <(grep -v '^#' "$ENV_FILE" | grep -v '^$')
    set +o allexport
    ok "Loaded $ENV_FILE"
fi

ACR_NAME="${ACR_NAME:?ACR_NAME must be set in .env.$ENVIRONMENT}"
RESOURCE_GROUP="${AZURE_RESOURCE_GROUP:?AZURE_RESOURCE_GROUP must be set}"
AKS_CLUSTER="${AKS_CLUSTER_NAME:?AKS_CLUSTER_NAME must be set}"

# ── Image tag ─────────────────────────────────────────────────────────────────
if [[ -z "$IMAGE_TAG" ]]; then
    SHORT_SHA=$(git -C "$REPO_ROOT" rev-parse --short HEAD 2>/dev/null || echo "latest")
    IMAGE_TAG="${SHORT_SHA}-$(date +%Y%m%d%H%M%S)"
fi
ok "Image tag: $IMAGE_TAG"

# ── Terraform ─────────────────────────────────────────────────────────────────
if [[ "$SKIP_INFRA" == "false" ]]; then
    step "Provisioning Azure infrastructure with Terraform"
    cd "$TERRAFORM_DIR"

    terraform init -upgrade

    terraform workspace select "$ENVIRONMENT" 2>/dev/null \
        || terraform workspace new "$ENVIRONMENT"

    terraform plan -var "environment=$ENVIRONMENT" -out=tfplan

    echo ""
    read -r -p "  Apply Terraform plan? [y/N] " confirm
    if [[ "$confirm" =~ ^[Yy]$ ]]; then
        terraform apply tfplan
        ok "Infrastructure provisioned"
    else
        warn "Terraform apply skipped by user"
    fi

    cd "$REPO_ROOT"
else
    warn "Skipping infrastructure provisioning (--skip-infra)"
fi

# ── ACR login ─────────────────────────────────────────────────────────────────
step "Logging in to ACR ($ACR_NAME)"
az acr login --name "$ACR_NAME"
ok "ACR login successful"

# ── Build & Push ──────────────────────────────────────────────────────────────
if [[ "$SKIP_BUILD" == "false" ]]; then
    step "Building and pushing Docker images"

    build_and_push() {
        local name="$1" dockerfile="$2" context="$3"
        echo "  Building $name..."
        docker build -f "$dockerfile" \
            -t "${ACR_NAME}.azurecr.io/${name}:${IMAGE_TAG}" \
            -t "${ACR_NAME}.azurecr.io/${name}:latest" \
            "$context"
        docker push "${ACR_NAME}.azurecr.io/${name}:${IMAGE_TAG}"
        docker push "${ACR_NAME}.azurecr.io/${name}:latest"
        ok "$name pushed"
    }

    build_and_push "smartcity-api" \
        "$REPO_ROOT/DevOps/Docker/Dockerfile.api" \
        "$REPO_ROOT"

    build_and_push "smartcity-ai" \
        "$REPO_ROOT/Backend/SmartCity.AI/Dockerfile" \
        "$REPO_ROOT/Backend/SmartCity.AI"

    build_and_push "smartcity-dbup" \
        "$REPO_ROOT/DevOps/Docker/Dockerfile.dbup" \
        "$REPO_ROOT/Database/SmartCity.DbUp"

    # Portal images
    docker build -f "$REPO_ROOT/DevOps/Docker/Dockerfile.portal" \
        -t "${ACR_NAME}.azurecr.io/smartcity-public-portal:${IMAGE_TAG}" \
        -t "${ACR_NAME}.azurecr.io/smartcity-public-portal:latest" \
        "$REPO_ROOT/PublicPortal"
    docker push "${ACR_NAME}.azurecr.io/smartcity-public-portal:${IMAGE_TAG}"
    ok "smartcity-public-portal pushed"

    docker build -f "$REPO_ROOT/DevOps/Docker/Dockerfile.portal" \
        -t "${ACR_NAME}.azurecr.io/smartcity-admin-portal:${IMAGE_TAG}" \
        -t "${ACR_NAME}.azurecr.io/smartcity-admin-portal:latest" \
        "$REPO_ROOT/AdminPortal"
    docker push "${ACR_NAME}.azurecr.io/smartcity-admin-portal:${IMAGE_TAG}"
    ok "smartcity-admin-portal pushed"
else
    warn "Skipping image build (--skip-build)"
fi

# ── AKS context ───────────────────────────────────────────────────────────────
step "Configuring kubectl for AKS ($AKS_CLUSTER)"

if [[ "$ENVIRONMENT" == "production" ]]; then
    PROD_RG="${AZURE_RESOURCE_GROUP_PROD:-$RESOURCE_GROUP}"
    PROD_CLUSTER="${AKS_CLUSTER_NAME_PROD:-$AKS_CLUSTER}"
    az aks get-credentials --resource-group "$PROD_RG" --name "$PROD_CLUSTER" --overwrite-existing
else
    az aks get-credentials --resource-group "$RESOURCE_GROUP" --name "$AKS_CLUSTER" --overwrite-existing
fi

kubectl config set-context --current --namespace="$NAMESPACE"
kubectl create namespace "$NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -
ok "Namespace '$NAMESPACE' ready"

# ── DB Migrations ─────────────────────────────────────────────────────────────
if [[ "$SKIP_MIGRATIONS" == "false" ]]; then
    step "Running database migrations"

    kubectl delete pod dbup-migration -n "$NAMESPACE" --ignore-not-found=true

    DB_SECRET="${DB_CONNECTION_STRING:-}"
    if [[ -z "$DB_SECRET" ]]; then
        DB_SECRET=$(kubectl get secret smartcity-api-secrets -n "$NAMESPACE" \
            -o jsonpath='{.data.ConnectionStrings__DefaultConnection}' \
            | base64 --decode 2>/dev/null || echo "")
        [[ -z "$DB_SECRET" ]] && warn "DB_CONNECTION_STRING not available — migration pod may fail"
    fi

    kubectl run dbup-migration \
        --image="${ACR_NAME}.azurecr.io/smartcity-dbup:${IMAGE_TAG}" \
        --restart=Never \
        --env="ConnectionStrings__DefaultConnection=${DB_SECRET}" \
        --namespace="$NAMESPACE" \
        --image-pull-policy=Always

    echo "  Waiting for migration pod to be ready..."
    kubectl wait pod/dbup-migration --for=condition=Ready --timeout=60s -n "$NAMESPACE" 2>/dev/null || true
    kubectl logs -f dbup-migration -n "$NAMESPACE" || true
    kubectl wait pod/dbup-migration --for=condition=Ready=false --timeout=300s -n "$NAMESPACE" 2>/dev/null || true

    EXIT_CODE=$(kubectl get pod/dbup-migration -n "$NAMESPACE" \
        -o jsonpath='{.status.containerStatuses[0].state.terminated.exitCode}' 2>/dev/null || echo "1")
    [[ "$EXIT_CODE" == "0" ]] || fail "DB migration failed (exit code $EXIT_CODE)"

    kubectl delete pod/dbup-migration -n "$NAMESPACE" --ignore-not-found=true
    ok "Database migrations completed"
else
    warn "Skipping migrations (--skip-migrations)"
fi

# ── Helm deploy ───────────────────────────────────────────────────────────────
step "Deploying SmartCity to $ENVIRONMENT via Helm"

HELM_ARGS=(
    upgrade --install smartcity "$HELM_DIR"
    --namespace "$NAMESPACE"
    --set "global.imageTag=$IMAGE_TAG"
    --set "global.acrName=$ACR_NAME"
    --set "environment=$ENVIRONMENT"
    --wait --timeout 10m
)

if [[ "$ENVIRONMENT" == "production" ]]; then
    HELM_ARGS+=(
        --set "replicaCount.api=5"
        --set "replicaCount.portal=3"
        --atomic --timeout 15m
    )
fi

helm "${HELM_ARGS[@]}"
ok "Helm deploy successful"

# ── Health checks ─────────────────────────────────────────────────────────────
step "Running health checks"

for dep in smartcity-api smartcity-ai smartcity-portal smartcity-admin; do
    if kubectl rollout status deployment/"$dep" -n "$NAMESPACE" --timeout=120s &>/dev/null; then
        ok "$dep — healthy"
    else
        warn "$dep — rollout check failed (check 'kubectl get pods -n $NAMESPACE')"
    fi
done

API_HOST="${API_HOST:-api.smartcity.gov}"
if curl -sf --max-time 10 "https://${API_HOST}/health" -o /dev/null; then
    ok "API health endpoint responded"
else
    warn "API health via public URL failed (DNS may not resolve yet)"
fi

# ── Done ──────────────────────────────────────────────────────────────────────
echo -e "${GREEN}
╔══════════════════════════════════════════════════════╗
║   Deployment Complete!                               ║
╚══════════════════════════════════════════════════════╝${NC}"
echo "  Environment : $ENVIRONMENT"
echo "  Image tag   : $IMAGE_TAG"
echo "  Namespace   : $NAMESPACE"
echo "  Portal      : https://portal.smartcity.gov"
echo "  Admin       : https://admin.smartcity.gov"
echo "  API Docs    : https://api.smartcity.gov/swagger"
