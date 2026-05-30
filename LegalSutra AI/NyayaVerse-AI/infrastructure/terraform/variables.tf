## ── Core ──────────────────────────────────────────────────────────────────────
variable "subscription_id" {
  description = "Azure Subscription ID"
  type        = string
  sensitive   = true
}

variable "tenant_id" {
  description = "Azure Active Directory Tenant ID"
  type        = string
  sensitive   = true
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "production"
  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be development, staging, or production."
  }
}

variable "location" {
  description = "Azure region for primary resources"
  type        = string
  default     = "Central India"
}

variable "location_secondary" {
  description = "Azure region for DR / replica resources"
  type        = string
  default     = "South India"
}

variable "project" {
  description = "Project name used as resource prefix"
  type        = string
  default     = "nyayaverse"
}

variable "tags" {
  description = "Common tags applied to all resources"
  type        = map(string)
  default = {
    Project     = "NyayaVerse AI"
    Environment = "production"
    ManagedBy   = "Terraform"
    Owner       = "platform@nyayaverse.in"
    CostCenter  = "Engineering"
  }
}

## ── AKS ───────────────────────────────────────────────────────────────────────
variable "aks_kubernetes_version" {
  description = "Kubernetes version for AKS cluster"
  type        = string
  default     = "1.29"
}

variable "aks_system_node_count" {
  description = "Number of nodes in the system node pool"
  type        = number
  default     = 3
}

variable "aks_system_vm_size" {
  description = "VM size for system node pool"
  type        = string
  default     = "Standard_D4s_v5"
}

variable "aks_ai_node_count" {
  description = "Min nodes in the AI node pool"
  type        = number
  default     = 2
}

variable "aks_ai_node_max" {
  description = "Max nodes for AI autoscaler"
  type        = number
  default     = 10
}

variable "aks_ai_vm_size" {
  description = "VM size for AI node pool (GPU-optimised)"
  type        = string
  default     = "Standard_D8s_v5"
}

## ── Database ──────────────────────────────────────────────────────────────────
variable "sql_admin_login" {
  description = "SQL Server administrator login"
  type        = string
  default     = "nyayaadmin"
  sensitive   = true
}

variable "sql_admin_password" {
  description = "SQL Server administrator password"
  type        = string
  sensitive   = true
}

variable "sql_sku" {
  description = "Azure SQL Database SKU"
  type        = string
  default     = "GP_Gen5_4"
}

variable "sql_max_size_gb" {
  description = "SQL Database max storage in GB"
  type        = number
  default     = 256
}

## ── Azure OpenAI ──────────────────────────────────────────────────────────────
variable "openai_sku" {
  description = "Azure OpenAI SKU tier"
  type        = string
  default     = "S0"
}

variable "gpt4o_capacity" {
  description = "GPT-4o deployment capacity (thousands of tokens per minute)"
  type        = number
  default     = 100
}

variable "embedding_capacity" {
  description = "Embedding model capacity (thousands of tokens per minute)"
  type        = number
  default     = 120
}

## ── Key Vault ─────────────────────────────────────────────────────────────────
variable "key_vault_sku" {
  description = "Azure Key Vault SKU"
  type        = string
  default     = "premium"
  validation {
    condition     = contains(["standard", "premium"], var.key_vault_sku)
    error_message = "Key Vault SKU must be standard or premium."
  }
}

## ── ACR ───────────────────────────────────────────────────────────────────────
variable "acr_sku" {
  description = "Azure Container Registry SKU"
  type        = string
  default     = "Premium"
  validation {
    condition     = contains(["Basic", "Standard", "Premium"], var.acr_sku)
    error_message = "ACR SKU must be Basic, Standard, or Premium."
  }
}

## ── Notification ──────────────────────────────────────────────────────────────
variable "sendgrid_api_key" {
  description = "SendGrid API key for email notifications"
  type        = string
  sensitive   = true
  default     = ""
}

variable "alert_email" {
  description = "Email address for Azure Monitor alerts"
  type        = string
  default     = "alerts@nyayaverse.in"
}
