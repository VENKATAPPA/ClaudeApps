## NyayaVerse AI — Azure Infrastructure Root Module
## Provisions: Resource Groups, AKS, ACR, Azure SQL, Key Vault, Storage, AI Services, Monitor

locals {
  prefix      = "${var.project}-${var.environment}"
  short_env   = substr(var.environment, 0, 4)  # prod / stag / dev
  common_tags = merge(var.tags, { Environment = var.environment })
}

## ── Resource Groups ───────────────────────────────────────────────────────────
resource "azurerm_resource_group" "main" {
  name     = "${local.prefix}-rg"
  location = var.location
  tags     = local.common_tags
}

resource "azurerm_resource_group" "data" {
  name     = "${local.prefix}-data-rg"
  location = var.location
  tags     = local.common_tags
}

resource "azurerm_resource_group" "ai" {
  name     = "${local.prefix}-ai-rg"
  location = var.location
  tags     = local.common_tags
}

resource "azurerm_resource_group" "monitoring" {
  name     = "${local.prefix}-monitoring-rg"
  location = var.location
  tags     = local.common_tags
}

## ── Networking ────────────────────────────────────────────────────────────────
resource "azurerm_virtual_network" "main" {
  name                = "${local.prefix}-vnet"
  resource_group_name = azurerm_resource_group.main.name
  location            = var.location
  address_space       = ["10.0.0.0/8"]
  tags                = local.common_tags
}

resource "azurerm_subnet" "aks_system" {
  name                 = "aks-system-subnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.1.0.0/16"]
}

resource "azurerm_subnet" "aks_ai" {
  name                 = "aks-ai-subnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.2.0.0/16"]
}

resource "azurerm_subnet" "data" {
  name                 = "data-subnet"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = ["10.3.0.0/16"]
  service_endpoints    = ["Microsoft.Sql", "Microsoft.Storage", "Microsoft.KeyVault"]
}

## ── Modules ───────────────────────────────────────────────────────────────────
module "acr" {
  source              = "./modules/acr"
  name                = replace("${local.prefix}acr", "-", "")
  resource_group_name = azurerm_resource_group.main.name
  location            = var.location
  sku                 = var.acr_sku
  tags                = local.common_tags
}

module "aks" {
  source              = "./modules/aks"
  name                = "${local.prefix}-aks"
  resource_group_name = azurerm_resource_group.main.name
  location            = var.location
  kubernetes_version  = var.aks_kubernetes_version

  system_node_count = var.aks_system_node_count
  system_vm_size    = var.aks_system_vm_size
  system_subnet_id  = azurerm_subnet.aks_system.id

  ai_node_min    = var.aks_ai_node_count
  ai_node_max    = var.aks_ai_node_max
  ai_vm_size     = var.aks_ai_vm_size
  ai_subnet_id   = azurerm_subnet.aks_ai.id

  acr_id = module.acr.id
  tags   = local.common_tags
}

module "databases" {
  source              = "./modules/databases"
  prefix              = local.prefix
  resource_group_name = azurerm_resource_group.data.name
  location            = var.location
  subnet_id           = azurerm_subnet.data.id
  vnet_id             = azurerm_virtual_network.main.id

  sql_admin_login    = var.sql_admin_login
  sql_admin_password = var.sql_admin_password
  sql_sku            = var.sql_sku
  sql_max_size_gb    = var.sql_max_size_gb

  tags = local.common_tags
}

module "storage" {
  source              = "./modules/storage"
  prefix              = local.prefix
  resource_group_name = azurerm_resource_group.data.name
  location            = var.location
  subnet_id           = azurerm_subnet.data.id
  tags                = local.common_tags
}

module "key_vault" {
  source              = "./modules/key_vault"
  name                = "${local.prefix}-kv"
  resource_group_name = azurerm_resource_group.main.name
  location            = var.location
  sku                 = var.key_vault_sku
  tenant_id           = var.tenant_id
  aks_identity_id     = module.aks.kubelet_identity_object_id
  tags                = local.common_tags
}

module "ai_services" {
  source              = "./modules/ai_services"
  prefix              = local.prefix
  resource_group_name = azurerm_resource_group.ai.name
  location            = var.location

  openai_sku           = var.openai_sku
  gpt4o_capacity       = var.gpt4o_capacity
  embedding_capacity   = var.embedding_capacity

  key_vault_id = module.key_vault.id
  tags         = local.common_tags
}

module "monitoring" {
  source              = "./modules/monitoring"
  prefix              = local.prefix
  resource_group_name = azurerm_resource_group.monitoring.name
  location            = var.location
  aks_id              = module.aks.id
  sql_server_id       = module.databases.sql_server_id
  alert_email         = var.alert_email
  tags                = local.common_tags
}

## ── Store secrets in Key Vault ────────────────────────────────────────────────
resource "azurerm_key_vault_secret" "sql_connection_identity" {
  name         = "sql-identity-connection"
  value        = "Server=${module.databases.sql_server_fqdn};Database=NyayaVerseIdentity;User Id=${var.sql_admin_login};Password=${var.sql_admin_password};Encrypt=True;TrustServerCertificate=False"
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "sql_connection_users" {
  name         = "sql-users-connection"
  value        = "Server=${module.databases.sql_server_fqdn};Database=NyayaVerseUsers;User Id=${var.sql_admin_login};Password=${var.sql_admin_password};Encrypt=True;TrustServerCertificate=False"
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "sql_connection_ai" {
  name         = "sql-ai-connection"
  value        = "Server=${module.databases.sql_server_fqdn};Database=NyayaVerseAI;User Id=${var.sql_admin_login};Password=${var.sql_admin_password};Encrypt=True;TrustServerCertificate=False"
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "openai_endpoint" {
  name         = "azure-openai-endpoint"
  value        = module.ai_services.openai_endpoint
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "openai_key" {
  name         = "azure-openai-key"
  value        = module.ai_services.openai_primary_key
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "form_recognizer_endpoint" {
  name         = "azure-form-recognizer-endpoint"
  value        = module.ai_services.form_recognizer_endpoint
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "form_recognizer_key" {
  name         = "azure-form-recognizer-key"
  value        = module.ai_services.form_recognizer_primary_key
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "blob_connection" {
  name         = "azure-blob-connection"
  value        = module.storage.primary_connection_string
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}

resource "azurerm_key_vault_secret" "sendgrid_key" {
  count        = var.sendgrid_api_key != "" ? 1 : 0
  name         = "sendgrid-api-key"
  value        = var.sendgrid_api_key
  key_vault_id = module.key_vault.id
  depends_on   = [module.key_vault]
}
