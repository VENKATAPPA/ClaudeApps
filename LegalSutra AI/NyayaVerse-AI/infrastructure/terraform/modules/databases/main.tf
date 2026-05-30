## ── Azure SQL Server ──────────────────────────────────────────────────────────
resource "random_string" "sql_suffix" {
  length  = 6
  special = false
  upper   = false
}

resource "azurerm_mssql_server" "main" {
  name                         = "${var.prefix}-sql-${random_string.sql_suffix.result}"
  resource_group_name          = var.resource_group_name
  location                     = var.location
  version                      = "12.0"
  administrator_login          = var.sql_admin_login
  administrator_login_password = var.sql_admin_password
  minimum_tls_version          = "1.2"

  azuread_administrator {
    login_username              = "AzureAD Admin"
    object_id                   = data.azurerm_client_config.current.object_id
    azuread_authentication_only = false
  }

  identity {
    type = "SystemAssigned"
  }

  tags = var.tags
}

data "azurerm_client_config" "current" {}

resource "azurerm_mssql_server_extended_auditing_policy" "main" {
  server_id                               = azurerm_mssql_server.main.id
  storage_account_access_key              = var.storage_account_access_key
  storage_endpoint                        = var.storage_endpoint
  retention_in_days                       = 90
  log_monitoring_enabled                  = true
}

## Databases
locals {
  databases = [
    "NyayaVerseIdentity",
    "NyayaVerseUsers",
    "NyayaVerseCases",
    "NyayaVerseAI",
    "NyayaVerseAIChat",
    "NyayaVerseJudgments",
    "NyayaVerseAnalytics",
    "NyayaVerseAudit",
  ]
}

resource "azurerm_mssql_database" "dbs" {
  for_each    = toset(local.databases)
  name        = each.value
  server_id   = azurerm_mssql_server.main.id
  sku_name    = var.sql_sku
  max_size_gb = var.sql_max_size_gb

  short_term_retention_policy {
    retention_days           = 7
    backup_interval_in_hours = 12
  }

  long_term_retention_policy {
    weekly_retention  = "P4W"
    monthly_retention = "P6M"
    yearly_retention  = "P1Y"
    week_of_year      = 1
  }

  tags = var.tags
}

## Firewall — allow Azure services + private endpoint only
resource "azurerm_mssql_firewall_rule" "azure_services" {
  name      = "AllowAzureServices"
  server_id = azurerm_mssql_server.main.id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "0.0.0.0"
}

## Private Endpoint for SQL Server
resource "azurerm_private_endpoint" "sql" {
  name                = "${var.prefix}-sql-pe"
  resource_group_name = var.resource_group_name
  location            = var.location
  subnet_id           = var.subnet_id
  tags                = var.tags

  private_service_connection {
    name                           = "${var.prefix}-sql-psc"
    private_connection_resource_id = azurerm_mssql_server.main.id
    subresource_names              = ["sqlServer"]
    is_manual_connection           = false
  }

  private_dns_zone_group {
    name                 = "sql-dns-group"
    private_dns_zone_ids = [azurerm_private_dns_zone.sql.id]
  }
}

resource "azurerm_private_dns_zone" "sql" {
  name                = "privatelink.database.windows.net"
  resource_group_name = var.resource_group_name
  tags                = var.tags
}

resource "azurerm_private_dns_zone_virtual_network_link" "sql" {
  name                  = "${var.prefix}-sql-dns-link"
  resource_group_name   = var.resource_group_name
  private_dns_zone_name = azurerm_private_dns_zone.sql.name
  virtual_network_id    = var.vnet_id
}
