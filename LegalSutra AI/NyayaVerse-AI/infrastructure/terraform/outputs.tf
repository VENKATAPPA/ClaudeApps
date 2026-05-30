## ── AKS ───────────────────────────────────────────────────────────────────────
output "aks_cluster_name" {
  description = "AKS cluster name"
  value       = module.aks.name
}

output "aks_resource_group" {
  description = "AKS cluster resource group"
  value       = azurerm_resource_group.main.name
}

output "aks_kube_config_raw" {
  description = "Raw kubeconfig (sensitive)"
  value       = module.aks.kube_config_raw
  sensitive   = true
}

## ── ACR ───────────────────────────────────────────────────────────────────────
output "acr_login_server" {
  description = "ACR login server URL"
  value       = module.acr.login_server
}

output "acr_name" {
  description = "ACR resource name"
  value       = module.acr.name
}

## ── Database ──────────────────────────────────────────────────────────────────
output "sql_server_fqdn" {
  description = "Azure SQL Server fully-qualified domain name"
  value       = module.databases.sql_server_fqdn
}

## ── Storage ───────────────────────────────────────────────────────────────────
output "storage_account_name" {
  description = "Azure Blob Storage account name"
  value       = module.storage.account_name
}

output "storage_primary_endpoint" {
  description = "Blob service primary endpoint"
  value       = module.storage.primary_blob_endpoint
}

## ── Key Vault ─────────────────────────────────────────────────────────────────
output "key_vault_uri" {
  description = "Azure Key Vault URI"
  value       = module.key_vault.vault_uri
}

output "key_vault_name" {
  description = "Azure Key Vault name"
  value       = module.key_vault.name
}

## ── AI Services ───────────────────────────────────────────────────────────────
output "openai_endpoint" {
  description = "Azure OpenAI endpoint URL"
  value       = module.ai_services.openai_endpoint
}

output "form_recognizer_endpoint" {
  description = "Azure Form Recognizer endpoint URL"
  value       = module.ai_services.form_recognizer_endpoint
}

## ── Monitoring ────────────────────────────────────────────────────────────────
output "log_analytics_workspace_id" {
  description = "Log Analytics Workspace ID"
  value       = module.monitoring.log_analytics_workspace_id
}

output "application_insights_connection_string" {
  description = "Application Insights connection string (sensitive)"
  value       = module.monitoring.application_insights_connection_string
  sensitive   = true
}

output "grafana_endpoint" {
  description = "Azure Managed Grafana endpoint"
  value       = module.monitoring.grafana_endpoint
}
