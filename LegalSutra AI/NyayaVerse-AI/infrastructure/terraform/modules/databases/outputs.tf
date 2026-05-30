output "sql_server_id" { value = azurerm_mssql_server.main.id }
output "sql_server_fqdn" { value = azurerm_mssql_server.main.fully_qualified_domain_name }
output "database_ids" { value = { for k, v in azurerm_mssql_database.dbs : k => v.id } }
