output "openai_endpoint" { value = azurerm_cognitive_account.openai.endpoint }
output "openai_primary_key" {
  value     = azurerm_cognitive_account.openai.primary_access_key
  sensitive = true
}
output "form_recognizer_endpoint" { value = azurerm_cognitive_account.form_recognizer.endpoint }
output "form_recognizer_primary_key" {
  value     = azurerm_cognitive_account.form_recognizer.primary_access_key
  sensitive = true
}
output "language_endpoint" { value = azurerm_cognitive_account.language.endpoint }
output "translator_endpoint" { value = "https://api.cognitive.microsofttranslator.com" }
