variable "name" { type = string }
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "sku" { type = string; default = "premium" }
variable "tenant_id" { type = string }
variable "aks_identity_id" { type = string }
variable "tags" { type = map(string) }
