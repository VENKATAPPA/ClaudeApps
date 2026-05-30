variable "prefix" { type = string }
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "subnet_id" { type = string }
variable "vnet_id" { type = string }
variable "sql_admin_login" { type = string; sensitive = true }
variable "sql_admin_password" { type = string; sensitive = true }
variable "sql_sku" { type = string; default = "GP_Gen5_4" }
variable "sql_max_size_gb" { type = number; default = 256 }
variable "tags" { type = map(string) }
variable "storage_account_access_key" { type = string; sensitive = true; default = "" }
variable "storage_endpoint" { type = string; default = "" }
