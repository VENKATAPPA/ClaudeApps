## ── Log Analytics Workspace ───────────────────────────────────────────────────
resource "azurerm_log_analytics_workspace" "main" {
  name                = "${var.prefix}-law"
  resource_group_name = var.resource_group_name
  location            = var.location
  sku                 = "PerGB2018"
  retention_in_days   = 90
  tags                = var.tags
}

## ── Application Insights ──────────────────────────────────────────────────────
resource "azurerm_application_insights" "main" {
  name                = "${var.prefix}-appinsights"
  resource_group_name = var.resource_group_name
  location            = var.location
  workspace_id        = azurerm_log_analytics_workspace.main.id
  application_type    = "web"
  retention_in_days   = 90
  tags                = var.tags
}

## ── Azure Managed Grafana ─────────────────────────────────────────────────────
resource "azurerm_dashboard_grafana" "main" {
  name                = "${var.prefix}-grafana"
  resource_group_name = var.resource_group_name
  location            = var.location
  sku                 = "Standard"

  azure_monitor_workspace_integrations {
    resource_id = azurerm_monitor_workspace.main.id
  }

  identity {
    type = "SystemAssigned"
  }

  tags = var.tags
}

## ── Azure Monitor Workspace (for Prometheus metrics) ─────────────────────────
resource "azurerm_monitor_workspace" "main" {
  name                = "${var.prefix}-amw"
  resource_group_name = var.resource_group_name
  location            = var.location
  tags                = var.tags
}

## Link AKS to Azure Monitor Workspace for managed Prometheus
resource "azurerm_monitor_data_collection_rule" "aks" {
  name                = "${var.prefix}-aks-dcr"
  resource_group_name = var.resource_group_name
  location            = var.location
  tags                = var.tags

  destinations {
    monitor_account {
      monitor_account_id = azurerm_monitor_workspace.main.id
      name               = "azuremonitorworkspace"
    }
  }

  data_flow {
    streams      = ["Microsoft-PrometheusMetrics"]
    destinations = ["azuremonitorworkspace"]
  }

  data_sources {
    prometheus_forwarder {
      streams = ["Microsoft-PrometheusMetrics"]
      name    = "PrometheusDataSource"
    }
  }
}

resource "azurerm_monitor_data_collection_rule_association" "aks" {
  name                    = "${var.prefix}-aks-dcra"
  target_resource_id      = var.aks_id
  data_collection_rule_id = azurerm_monitor_data_collection_rule.aks.id
}

## ── Action Group (alerts → email) ────────────────────────────────────────────
resource "azurerm_monitor_action_group" "critical" {
  name                = "${var.prefix}-critical-ag"
  resource_group_name = var.resource_group_name
  short_name          = "NyayaCrit"
  tags                = var.tags

  email_receiver {
    name                    = "Platform Team"
    email_address           = var.alert_email
    use_common_alert_schema = true
  }
}

## ── Alert Rules ───────────────────────────────────────────────────────────────
resource "azurerm_monitor_metric_alert" "sql_cpu" {
  name                = "${var.prefix}-sql-cpu-alert"
  resource_group_name = var.resource_group_name
  scopes              = [var.sql_server_id]
  description         = "SQL Server CPU usage exceeds 80%"
  severity            = 2
  frequency           = "PT5M"
  window_size         = "PT15M"
  tags                = var.tags

  criteria {
    metric_namespace = "Microsoft.Sql/servers/databases"
    metric_name      = "cpu_percent"
    aggregation      = "Average"
    operator         = "GreaterThan"
    threshold        = 80
  }

  action {
    action_group_id = azurerm_monitor_action_group.critical.id
  }
}
