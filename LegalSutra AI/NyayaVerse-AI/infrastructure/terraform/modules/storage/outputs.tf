output "account_name" { value = azurerm_storage_account.main.name }
output "primary_blob_endpoint" { value = azurerm_storage_account.main.primary_blob_endpoint }
output "primary_connection_string" {
  value     = azurerm_storage_account.main.primary_connection_string
  sensitive = true
}
output "primary_access_key" {
  value     = azurerm_storage_account.main.primary_access_key
  sensitive = true
}
