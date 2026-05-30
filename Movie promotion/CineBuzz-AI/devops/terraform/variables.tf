# Variables for CineBuzz AI Terraform Configuration

variable "resource_group_name" {
  description = "Name of the Azure resource group"
  type        = string
  default     = "cinebuzz-rg"
}

variable "location" {
  description = "Azure region"
  type        = string
  default     = "East US"
}

variable "cluster_name" {
  description = "Name of the AKS cluster"
  type        = string
  default     = "cinebuzz-aks"
}

variable "node_count" {
  description = "Number of nodes in the AKS cluster"
  type        = number
  default     = 3
}

variable "vm_size" {
  description = "VM size for AKS nodes"
  type        = string
  default     = "Standard_D4s_v3"
}

variable "vnet_address_space" {
  description = "Virtual Network address space"
  type        = string
  default     = "10.0.0.0/16"
}

variable "subnet_address_prefix" {
  description = "Subnet address prefix"
  type        = string
  default     = "10.0.1.0/24"
}

variable "db_server_name" {
  description = "SQL Server name"
  type        = string
  default     = "cinebuzz-sqlserver"
}

variable "db_name" {
  description = "SQL Database name"
  type        = string
  default     = "CineBuzzAI"
}

variable "db_admin_username" {
  description = "SQL Database admin username"
  type        = string
  sensitive   = true
}

variable "db_admin_password" {
  description = "SQL Database admin password"
  type        = string
  sensitive   = true
}

variable "db_sku" {
  description = "SQL Database SKU"
  type        = string
  default     = "S2"
}

variable "redis_name" {
  description = "Redis Cache name"
  type        = string
  default     = "cinebuzz-redis"
}

variable "redis_capacity" {
  description = "Redis capacity"
  type        = number
  default     = 2
}

variable "redis_family" {
  description = "Redis family"
  type        = string
  default     = "C"
}

variable "redis_sku_name" {
  description = "Redis SKU"
  type        = string
  default     = "Standard"
}

variable "storage_account_name" {
  description = "Storage account name"
  type        = string
  default     = "cinebuzzstorage"
}

variable "cdn_profile_name" {
  description = "CDN profile name"
  type        = string
  default     = "cinebuzz-cdn"
}

variable "cdn_endpoint_name" {
  description = "CDN endpoint name"
  type        = string
  default     = "cinebuzz-cdn-endpoint"
}

variable "tags" {
  description = "Common tags for all resources"
  type        = map(string)
  default = {
    Environment = "Production"
    Project     = "CineBuzz"
    ManagedBy   = "Terraform"
  }
}
