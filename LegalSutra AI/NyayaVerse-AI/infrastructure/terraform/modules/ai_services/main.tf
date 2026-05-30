## ── Azure OpenAI ──────────────────────────────────────────────────────────────
resource "azurerm_cognitive_account" "openai" {
  name                = "${var.prefix}-openai"
  resource_group_name = var.resource_group_name
  location            = var.location
  kind                = "OpenAI"
  sku_name            = var.openai_sku
  custom_subdomain_name = "${var.prefix}-openai"

  network_acls {
    default_action = "Allow"
  }

  identity {
    type = "SystemAssigned"
  }

  tags = var.tags
}

## GPT-4o deployment
resource "azurerm_cognitive_deployment" "gpt4o" {
  name                 = "gpt-4o"
  cognitive_account_id = azurerm_cognitive_account.openai.id

  model {
    format  = "OpenAI"
    name    = "gpt-4o"
    version = "2024-11-20"
  }

  scale {
    type     = "Standard"
    capacity = var.gpt4o_capacity
  }
}

## Text Embedding 3 Large
resource "azurerm_cognitive_deployment" "embedding" {
  name                 = "text-embedding-3-large"
  cognitive_account_id = azurerm_cognitive_account.openai.id

  model {
    format  = "OpenAI"
    name    = "text-embedding-3-large"
    version = "1"
  }

  scale {
    type     = "Standard"
    capacity = var.embedding_capacity
  }
}

## GPT-4o-mini for lighter tasks (notifications, summaries)
resource "azurerm_cognitive_deployment" "gpt4o_mini" {
  name                 = "gpt-4o-mini"
  cognitive_account_id = azurerm_cognitive_account.openai.id

  model {
    format  = "OpenAI"
    name    = "gpt-4o-mini"
    version = "2024-07-18"
  }

  scale {
    type     = "Standard"
    capacity = 100
  }
}

## ── Azure Form Recognizer (Document Intelligence) ─────────────────────────────
resource "azurerm_cognitive_account" "form_recognizer" {
  name                  = "${var.prefix}-docint"
  resource_group_name   = var.resource_group_name
  location              = var.location
  kind                  = "FormRecognizer"
  sku_name              = "S0"
  custom_subdomain_name = "${var.prefix}-docint"

  network_acls {
    default_action = "Allow"
  }

  tags = var.tags
}

## ── Azure AI Language (for NER / legal entity extraction) ─────────────────────
resource "azurerm_cognitive_account" "language" {
  name                  = "${var.prefix}-language"
  resource_group_name   = var.resource_group_name
  location              = var.location
  kind                  = "TextAnalytics"
  sku_name              = "S"
  custom_subdomain_name = "${var.prefix}-language"

  network_acls {
    default_action = "Allow"
  }

  tags = var.tags
}

## ── Azure AI Translator (for 22 Indian languages) ────────────────────────────
resource "azurerm_cognitive_account" "translator" {
  name                = "${var.prefix}-translator"
  resource_group_name = var.resource_group_name
  location            = "global"
  kind                = "TextTranslation"
  sku_name            = "S1"

  tags = var.tags
}

## ── Store AI keys in Key Vault ────────────────────────────────────────────────
resource "azurerm_key_vault_secret" "openai_key" {
  name         = "azure-openai-key"
  value        = azurerm_cognitive_account.openai.primary_access_key
  key_vault_id = var.key_vault_id
}

resource "azurerm_key_vault_secret" "form_recognizer_key" {
  name         = "azure-form-recognizer-key"
  value        = azurerm_cognitive_account.form_recognizer.primary_access_key
  key_vault_id = var.key_vault_id
}

resource "azurerm_key_vault_secret" "language_key" {
  name         = "azure-language-key"
  value        = azurerm_cognitive_account.language.primary_access_key
  key_vault_id = var.key_vault_id
}

resource "azurerm_key_vault_secret" "translator_key" {
  name         = "azure-translator-key"
  value        = azurerm_cognitive_account.translator.primary_access_key
  key_vault_id = var.key_vault_id
}
