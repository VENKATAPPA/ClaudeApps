terraform {
  required_version = ">= 1.7.0"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = "~> 3.110" }
    azuread = { source = "hashicorp/azuread", version = "~> 2.53" }
    random  = { source = "hashicorp/random",  version = "~> 3.6" }
  }
  backend "azurerm" {
    resource_group_name  = "smartcity-tfstate-rg"
    storage_account_name = "smartcitytfstate"
    container_name       = "tfstate"
    key                  = "smartcity.tfstate"
  }
}

provider "azurerm" {
  features {
    key_vault { purge_soft_delete_on_destroy = false }
    resource_group { prevent_deletion_if_contains_resources = false }
  }
}

locals {
  prefix      = "smartcity"
  environment = var.environment
  location    = var.location
  tags = {
    Project     = "EcoRoadVision"
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

# ── Resource Group ────────────────────────────────────────────────────────────
resource "azurerm_resource_group" "main" {
  name     = "${local.prefix}-${local.environment}-rg"
  location = local.location
  tags     = local.tags
}

# ── Azure Container Registry ──────────────────────────────────────────────────
resource "azurerm_container_registry" "acr" {
  name                = "${local.prefix}${local.environment}acr"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  sku                 = var.environment == "production" ? "Premium" : "Basic"
  admin_enabled       = false
  tags                = local.tags
}

# ── Azure Kubernetes Service ──────────────────────────────────────────────────
resource "azurerm_kubernetes_cluster" "aks" {
  name                = "${local.prefix}-${local.environment}-aks"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  dns_prefix          = "${local.prefix}-${local.environment}"
  kubernetes_version  = var.kubernetes_version
  tags                = local.tags

  default_node_pool {
    name                = "system"
    node_count          = var.aks_node_count
    vm_size             = var.aks_vm_size
    os_disk_size_gb     = 100
    vnet_subnet_id      = azurerm_subnet.aks.id
    enable_auto_scaling = true
    min_count           = 1
    max_count           = var.environment == "production" ? 10 : 3
    type                = "VirtualMachineScaleSets"
    zones               = var.environment == "production" ? ["1", "2", "3"] : null
  }

  identity { type = "SystemAssigned" }

  network_profile {
    network_plugin    = "azure"
    network_policy    = "calico"
    load_balancer_sku = "standard"
  }

  oms_agent {
    log_analytics_workspace_id = azurerm_log_analytics_workspace.main.id
  }

  key_vault_secrets_provider {
    secret_rotation_enabled = true
  }
}

# ── AI GPU Node Pool ──────────────────────────────────────────────────────────
resource "azurerm_kubernetes_cluster_node_pool" "gpu" {
  count                 = var.environment == "production" ? 1 : 0
  name                  = "gpu"
  kubernetes_cluster_id = azurerm_kubernetes_cluster.aks.id
  vm_size               = "Standard_NC6s_v3"
  node_count            = 1
  enable_auto_scaling   = true
  min_count             = 0
  max_count             = 3
  vnet_subnet_id        = azurerm_subnet.aks.id

  node_labels = { "hardware" = "gpu", "workload" = "ai" }
  node_taints = ["nvidia.com/gpu=present:NoSchedule"]
}

# ── Azure SQL Database ────────────────────────────────────────────────────────
resource "azurerm_mssql_server" "sql" {
  name                         = "${local.prefix}-${local.environment}-sql"
  resource_group_name          = azurerm_resource_group.main.name
  location                     = azurerm_resource_group.main.location
  version                      = "12.0"
  administrator_login          = var.sql_admin_user
  administrator_login_password = random_password.sql_password.result
  minimum_tls_version          = "1.2"
  tags                         = local.tags

  azuread_administrator {
    login_username = var.sql_aad_admin_login
    object_id      = var.sql_aad_admin_object_id
  }
}

resource "random_password" "sql_password" {
  length           = 24
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "azurerm_mssql_database" "smartcity" {
  name         = "SmartCityDB"
  server_id    = azurerm_mssql_server.sql.id
  collation    = "SQL_Latin1_General_CP1_CI_AS"
  max_size_gb  = var.environment == "production" ? 100 : 10
  sku_name     = var.environment == "production" ? "S4" : "S2"
  tags         = local.tags

  short_term_retention_policy { retention_days = 7 }
}

# ── Azure Blob Storage ────────────────────────────────────────────────────────
resource "azurerm_storage_account" "main" {
  name                     = "${local.prefix}${local.environment}stor"
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = var.environment == "production" ? "GRS" : "LRS"
  min_tls_version          = "TLS1_2"
  tags                     = local.tags
}

resource "azurerm_storage_container" "images" {
  name                  = "smartcity-images"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

resource "azurerm_storage_container" "ai_results" {
  name                  = "smartcity-ai-results"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

# ── Service Bus ───────────────────────────────────────────────────────────────
resource "azurerm_servicebus_namespace" "main" {
  name                = "${local.prefix}-${local.environment}-sb"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "Standard"
  tags                = local.tags
}

resource "azurerm_servicebus_queue" "ai_queue" {
  name                = "smartcity-ai-queue"
  namespace_id        = azurerm_servicebus_namespace.main.id
  max_delivery_count  = 5
}

resource "azurerm_servicebus_queue" "notifications" {
  name                = "smartcity-notifications"
  namespace_id        = azurerm_servicebus_namespace.main.id
  max_delivery_count  = 3
}

# ── Key Vault ─────────────────────────────────────────────────────────────────
resource "azurerm_key_vault" "main" {
  name                        = "${local.prefix}-${local.environment}-kv"
  location                    = azurerm_resource_group.main.location
  resource_group_name         = azurerm_resource_group.main.name
  tenant_id                   = data.azurerm_client_config.current.tenant_id
  sku_name                    = "standard"
  purge_protection_enabled    = var.environment == "production"
  soft_delete_retention_days  = 90
  tags                        = local.tags
}

data "azurerm_client_config" "current" {}

# Key Vault secrets
resource "azurerm_key_vault_secret" "sql_connection" {
  name         = "SqlConnectionString"
  value        = "Server=${azurerm_mssql_server.sql.fully_qualified_domain_name},1433;Database=SmartCityDB;User Id=${var.sql_admin_user};Password=${random_password.sql_password.result};Encrypt=True;"
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "storage_connection" {
  name         = "AzureStorageConnection"
  value        = azurerm_storage_account.main.primary_connection_string
  key_vault_id = azurerm_key_vault.main.id
}

resource "azurerm_key_vault_secret" "jwt_secret" {
  name         = "JwtSecret"
  value        = random_password.jwt_secret.result
  key_vault_id = azurerm_key_vault.main.id
}

resource "random_password" "jwt_secret" {
  length  = 64
  special = true
}

# ── Application Insights ──────────────────────────────────────────────────────
resource "azurerm_log_analytics_workspace" "main" {
  name                = "${local.prefix}-${local.environment}-law"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
  tags                = local.tags
}

resource "azurerm_application_insights" "main" {
  name                = "${local.prefix}-${local.environment}-appi"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  workspace_id        = azurerm_log_analytics_workspace.main.id
  application_type    = "web"
  tags                = local.tags
}

# ── Virtual Network ────────────────────────────────────────────────────────────
resource "azurerm_virtual_network" "main" {
  name                = "${local.prefix}-${local.environment}-vnet"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  address_space       = ["10.0.0.0/8"]
  tags                = local.tags
}

resource "azurerm_subnet" "aks" {
  name                 = "aks-subnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.1.0.0/16"]
}

resource "azurerm_subnet" "appgw" {
  name                 = "appgw-subnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.2.0.0/24"]
}
