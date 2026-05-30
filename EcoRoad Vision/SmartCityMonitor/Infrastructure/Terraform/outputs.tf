output "resource_group_name"       { value = azurerm_resource_group.main.name }
output "acr_login_server"          { value = azurerm_container_registry.acr.login_server }
output "aks_cluster_name"          { value = azurerm_kubernetes_cluster.aks.name }
output "aks_kube_config"           { value = azurerm_kubernetes_cluster.aks.kube_config_raw; sensitive = true }
output "sql_server_fqdn"           { value = azurerm_mssql_server.sql.fully_qualified_domain_name }
output "storage_account_name"      { value = azurerm_storage_account.main.name }
output "key_vault_uri"             { value = azurerm_key_vault.main.vault_uri }
output "app_insights_conn_string"  { value = azurerm_application_insights.main.connection_string; sensitive = true }
output "servicebus_namespace"      { value = azurerm_servicebus_namespace.main.name }
