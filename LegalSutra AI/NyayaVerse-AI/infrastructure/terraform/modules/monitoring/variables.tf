variable "prefix" { type = string }
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "aks_id" { type = string }
variable "sql_server_id" { type = string }
variable "alert_email" { type = string }
variable "tags" { type = map(string) }
