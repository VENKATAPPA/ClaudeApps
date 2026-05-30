# Outputs for CineBuzz AI Terraform Configuration

output "kubernetes_cluster_name" {
  value       = azurerm_kubernetes_cluster.main.name
  description = "AKS cluster name"
}

output "kubernetes_cluster_host" {
  value       = azurerm_kubernetes_cluster.main.kube_config.0.host
  description = "AKS cluster host"
  sensitive   = true
}

output "resource_group_id" {
  value       = azurerm_resource_group.main.id
  description = "Resource group ID"
}

output "resource_group_name" {
  value       = azurerm_resource_group.main.name
  description = "Resource group name"
}

output "sql_server_fqdn" {
  value       = azurerm_mssql_server.main.fully_qualified_domain_name
  description = "SQL Server fully qualified domain name"
}

output "sql_database_id" {
  value       = azurerm_mssql_database.main.id
  description = "SQL Database ID"
}

output "redis_hostname" {
  value       = azurerm_redis_cache.main.hostname
  description = "Redis Cache hostname"
}

output "redis_port" {
  value       = azurerm_redis_cache.main.port
  description = "Redis Cache port"
}

output "redis_ssl_port" {
  value       = azurerm_redis_cache.main.ssl_port
  description = "Redis Cache SSL port"
}

output "storage_account_name" {
  value       = azurerm_storage_account.main.name
  description = "Storage account name"
}

output "storage_account_primary_blob_endpoint" {
  value       = azurerm_storage_account.main.primary_blob_endpoint
  description = "Storage account primary blob endpoint"
}

output "cdn_endpoint_fqdn" {
  value       = azurerm_cdn_endpoint.main.fqdn
  description = "CDN endpoint FQDN"
}

output "container_registry_login_server" {
  value       = azurerm_container_registry.main.login_server
  description = "Container registry login server"
}

output "application_insights_instrumentation_key" {
  value       = azurerm_application_insights.main.instrumentation_key
  description = "Application Insights instrumentation key"
  sensitive   = true
}

output "log_analytics_workspace_id" {
  value       = azurerm_log_analytics_workspace.main.workspace_id
  description = "Log Analytics workspace ID"
  sensitive   = true
}

output "kubeconfig" {
  value       = azurerm_kubernetes_cluster.main.kube_config_raw
  description = "Kubernetes cluster kubeconfig"
  sensitive   = true
}
