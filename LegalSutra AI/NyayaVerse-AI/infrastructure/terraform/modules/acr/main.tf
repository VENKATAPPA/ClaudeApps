resource "azurerm_container_registry" "main" {
  name                = var.name
  resource_group_name = var.resource_group_name
  location            = var.location
  sku                 = var.sku
  admin_enabled       = false
  tags                = var.tags

  georeplications {
    location                  = "South India"
    zone_redundancy_enabled   = false
    regional_endpoint_enabled = true
  }

  network_rule_set {
    default_action = "Allow"
  }

  retention_policy {
    days    = 30
    enabled = true
  }

  trust_policy {
    enabled = false
  }
}
