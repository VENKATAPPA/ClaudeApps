################################################################################
# NyayaOne AI — Azure Infrastructure (Terraform)
# Production-grade Azure cloud deployment
################################################################################

terraform {
  required_version = ">= 1.8.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.110"
    }
    azuread = {
      source  = "hashicorp/azuread"
      version = "~> 2.52"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.14"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.31"
    }
  }
  backend "azurerm" {
    resource_group_name  = "nyayaone-terraform-rg"
    storage_account_name = "nyayaonetfstate"
    container_name       = "tfstate"
    key                  = "production.terraform.tfstate"
  }
}

provider "azurerm" {
  features {
    key_vault {
      purge_soft_delete_on_destroy    = false
      recover_soft_deleted_key_vaults = true
    }
    resource_group {
      prevent_deletion_if_contains_resources = true
    }
  }
}

# ─── Data Sources ─────────────────────────────────────────────────────────────

data "azurerm_client_config" "current" {}

# ─── Resource Group ───────────────────────────────────────────────────────────

resource "azurerm_resource_group" "main" {
  name     = "nyayaone-${var.environment}-rg"
  location = var.location
  tags     = local.common_tags
}

# ─── AKS Cluster ──────────────────────────────────────────────────────────────

resource "azurerm_kubernetes_cluster" "main" {
  name                = "nyayaone-${var.environment}-aks"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  dns_prefix          = "nyayaone-${var.environment}"
  kubernetes_version  = var.kubernetes_version

  default_node_pool {
    name                         = "system"
    node_count                   = 3
    vm_size                      = "Standard_D4s_v5"
    os_disk_size_gb              = 100
    os_disk_type                 = "Ephemeral"
    vnet_subnet_id               = azurerm_subnet.aks.id
    enable_auto_scaling          = true
    min_count                    = 3
    max_count                    = 10
    only_critical_addons_enabled = true
    temporary_name_for_rotation  = "systemtemp"
    upgrade_settings {
      max_surge = "33%"
    }
  }

  identity {
    type = "SystemAssigned"
  }

  network_profile {
    network_plugin     = "azure"
    network_policy     = "azure"
    load_balancer_sku  = "standard"
    service_cidr       = "10.10.0.0/16"
    dns_service_ip     = "10.10.0.10"
    outbound_type      = "loadBalancer"
  }

  oms_agent {
    log_analytics_workspace_id      = azurerm_log_analytics_workspace.main.id
    msi_auth_for_monitoring_enabled = true
  }

  azure_active_directory_role_based_access_control {
    managed                = true
    azure_rbac_enabled     = true
    admin_group_object_ids = [var.aks_admin_group_id]
  }

  key_vault_secrets_provider {
    secret_rotation_enabled  = true
    secret_rotation_interval = "2m"
  }

  microsoft_defender {
    log_analytics_workspace_id = azurerm_log_analytics_workspace.main.id
  }

  tags = local.common_tags
}

# ─── AKS User Node Pool (Application Workloads) ───────────────────────────────

resource "azurerm_kubernetes_cluster_node_pool" "app" {
  name                  = "apppool"
  kubernetes_cluster_id = azurerm_kubernetes_cluster.main.id
  vm_size               = "Standard_D8s_v5"
  node_count            = 3
  enable_auto_scaling   = true
  min_count             = 3
  max_count             = 20
  vnet_subnet_id        = azurerm_subnet.aks.id
  os_disk_type          = "Ephemeral"
  node_labels = {
    "workload" = "application"
  }
  node_taints = []
  upgrade_settings {
    max_surge = "33%"
  }
  tags = local.common_tags
}

resource "azurerm_kubernetes_cluster_node_pool" "ai" {
  name                  = "aipool"
  kubernetes_cluster_id = azurerm_kubernetes_cluster.main.id
  vm_size               = "Standard_NC6s_v3"
  node_count            = 2
  enable_auto_scaling   = true
  min_count             = 1
  max_count             = 8
  vnet_subnet_id        = azurerm_subnet.aks.id
  node_labels = {
    "workload" = "ai"
  }
  node_taints = ["workload=ai:NoSchedule"]
  tags        = local.common_tags
}

# ─── Azure PostgreSQL Flexible Server ─────────────────────────────────────────

resource "azurerm_postgresql_flexible_server" "main" {
  name                          = "nyayaone-${var.environment}-pg"
  resource_group_name           = azurerm_resource_group.main.name
  location                      = azurerm_resource_group.main.location
  version                       = "16"
  delegated_subnet_id           = azurerm_subnet.postgres.id
  private_dns_zone_id           = azurerm_private_dns_zone.postgres.id
  administrator_login           = "nyayaoneadmin"
  administrator_password        = random_password.postgres_admin.result
  zone                          = "1"
  storage_mb                    = 131072
  storage_tier                  = "P20"
  backup_retention_days         = 35
  geo_redundant_backup_enabled  = true

  sku_name = "GP_Standard_D8s_v3"

  high_availability {
    mode                      = "ZoneRedundant"
    standby_availability_zone = "2"
  }

  maintenance_window {
    day_of_week  = 0
    start_hour   = 2
    start_minute = 0
  }

  tags = local.common_tags
}

# ─── Azure Cache for Redis ────────────────────────────────────────────────────

resource "azurerm_redis_cache" "main" {
  name                = "nyayaone-${var.environment}-redis"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  capacity            = 2
  family              = "P"
  sku_name            = "Premium"
  enable_non_ssl_port = false
  minimum_tls_version = "1.2"

  redis_configuration {
    maxmemory_reserved = 50
    maxmemory_delta    = 50
    maxmemory_policy   = "allkeys-lru"
    rdb_backup_enabled = true
    rdb_backup_frequency = 60
    rdb_storage_connection_string = azurerm_storage_account.main.primary_blob_connection_string
  }

  patch_schedule {
    day_of_week    = "Sunday"
    start_hour_utc = 2
  }

  tags = local.common_tags
}

# ─── Azure Service Bus ────────────────────────────────────────────────────────

resource "azurerm_servicebus_namespace" "main" {
  name                = "nyayaone-${var.environment}-sb"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  sku                 = "Premium"
  capacity            = 1
  zone_redundant      = true
  tags                = local.common_tags
}

resource "azurerm_servicebus_queue" "case_events" {
  name         = "case-events"
  namespace_id = azurerm_servicebus_namespace.main.id
  max_message_size_in_kilobytes = 1024
  default_message_ttl           = "P14D"
  dead_lettering_on_message_expiration = true
  duplicate_detection_history_time_window = "PT10M"
  enable_partitioning = true
}

resource "azurerm_servicebus_queue" "evidence_analysis" {
  name         = "evidence-analysis"
  namespace_id = azurerm_servicebus_namespace.main.id
  max_message_size_in_kilobytes = 102400
  default_message_ttl           = "P7D"
  lock_duration                 = "PT5M"
}

resource "azurerm_servicebus_topic" "ai_insights" {
  name         = "ai-insights"
  namespace_id = azurerm_servicebus_namespace.main.id
  enable_partitioning = true
}

# ─── Azure Key Vault ──────────────────────────────────────────────────────────

resource "azurerm_key_vault" "main" {
  name                          = "nyayaone-${var.environment}-kv"
  resource_group_name           = azurerm_resource_group.main.name
  location                      = azurerm_resource_group.main.location
  tenant_id                     = data.azurerm_client_config.current.tenant_id
  sku_name                      = "premium"
  enabled_for_disk_encryption   = true
  enabled_for_deployment        = true
  enabled_for_template_deployment = true
  purge_protection_enabled      = true
  soft_delete_retention_days    = 90
  enable_rbac_authorization     = true
  public_network_access_enabled = false
  tags                          = local.common_tags
}

# ─── Azure Storage Account ────────────────────────────────────────────────────

resource "azurerm_storage_account" "main" {
  name                            = "nyayaone${var.environment}stor"
  resource_group_name             = azurerm_resource_group.main.name
  location                        = azurerm_resource_group.main.location
  account_tier                    = "Standard"
  account_replication_type        = "GRS"
  account_kind                    = "StorageV2"
  access_tier                     = "Hot"
  https_traffic_only_enabled      = true
  min_tls_version                 = "TLS1_2"
  allow_nested_items_to_be_public = false
  enable_https_traffic_only       = true

  blob_properties {
    versioning_enabled = true
    delete_retention_policy {
      days = 90
    }
    container_delete_retention_policy {
      days = 90
    }
    change_feed_enabled = true
    last_access_time_enabled = true
  }

  identity {
    type = "SystemAssigned"
  }

  tags = local.common_tags
}

resource "azurerm_storage_container" "evidence" {
  name                  = "evidence"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

resource "azurerm_storage_container" "documents" {
  name                  = "documents"
  storage_account_name  = azurerm_storage_account.main.name
  container_access_type = "private"
}

# ─── Azure OpenAI ─────────────────────────────────────────────────────────────

resource "azurerm_cognitive_account" "openai" {
  name                  = "nyayaone-${var.environment}-openai"
  resource_group_name   = azurerm_resource_group.main.name
  location              = "eastus"
  kind                  = "OpenAI"
  sku_name              = "S0"
  custom_subdomain_name = "nyayaone-${var.environment}"
  tags                  = local.common_tags
}

resource "azurerm_cognitive_deployment" "gpt4o" {
  name                 = "gpt-4o"
  cognitive_account_id = azurerm_cognitive_account.openai.id
  model {
    format  = "OpenAI"
    name    = "gpt-4o"
    version = "2024-08-06"
  }
  scale {
    type     = "Standard"
    capacity = 100
  }
}

resource "azurerm_cognitive_deployment" "embeddings" {
  name                 = "text-embedding-3-large"
  cognitive_account_id = azurerm_cognitive_account.openai.id
  model {
    format  = "OpenAI"
    name    = "text-embedding-3-large"
    version = "1"
  }
  scale {
    type     = "Standard"
    capacity = 120
  }
}

# ─── Azure AI Search ──────────────────────────────────────────────────────────

resource "azurerm_search_service" "main" {
  name                = "nyayaone-${var.environment}-search"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  sku                 = "standard3"
  replica_count       = 3
  partition_count     = 3
  hosting_mode        = "default"
  tags                = local.common_tags
}

# ─── Log Analytics + Application Insights ────────────────────────────────────

resource "azurerm_log_analytics_workspace" "main" {
  name                = "nyayaone-${var.environment}-law"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  sku                 = "PerGB2018"
  retention_in_days   = 90
  tags                = local.common_tags
}

resource "azurerm_application_insights" "main" {
  name                = "nyayaone-${var.environment}-ai"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  workspace_id        = azurerm_log_analytics_workspace.main.id
  application_type    = "web"
  tags                = local.common_tags
}

# ─── Azure Front Door ─────────────────────────────────────────────────────────

resource "azurerm_cdn_frontdoor_profile" "main" {
  name                = "nyayaone-${var.environment}-afd"
  resource_group_name = azurerm_resource_group.main.name
  sku_name            = "Premium_AzureFrontDoor"
  tags                = local.common_tags
}

# ─── Azure Container Registry ─────────────────────────────────────────────────

resource "azurerm_container_registry" "main" {
  name                     = "nyayaone${var.environment}acr"
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  sku                      = "Premium"
  admin_enabled            = false
  zone_redundancy_enabled  = true
  export_policy_enabled    = false
  public_network_access_enabled = false
  tags                     = local.common_tags
}
