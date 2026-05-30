variable "environment" {
  description = "Deployment environment (local, development, qa, staging, production)"
  type        = string
  default     = "development"
  validation {
    condition     = contains(["local", "development", "qa", "staging", "production"], var.environment)
    error_message = "environment must be one of: local, development, qa, staging, production."
  }
}

variable "location" {
  description = "Azure region for resources"
  type        = string
  default     = "eastus"
}

variable "kubernetes_version" {
  description = "AKS Kubernetes version"
  type        = string
  default     = "1.29.9"
}

variable "aks_node_count" {
  description = "Initial AKS node count"
  type        = number
  default     = 2
}

variable "aks_vm_size" {
  description = "AKS node VM size"
  type        = string
  default     = "Standard_D4s_v3"
}

variable "sql_admin_user" {
  description = "SQL Server admin username"
  type        = string
  default     = "smartcityadmin"
  sensitive   = true
}

variable "sql_aad_admin_login" {
  description = "AAD admin login for SQL Server"
  type        = string
  default     = ""
}

variable "sql_aad_admin_object_id" {
  description = "AAD admin object ID for SQL Server"
  type        = string
  default     = ""
}

variable "azure_maps_sku" {
  description = "Azure Maps pricing tier (S0 or S1)"
  type        = string
  default     = "S1"
}
