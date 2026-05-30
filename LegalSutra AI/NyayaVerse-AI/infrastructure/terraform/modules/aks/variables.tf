variable "name" { type = string }
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "kubernetes_version" { type = string }
variable "system_node_count" { type = number }
variable "system_vm_size" { type = string }
variable "system_subnet_id" { type = string }
variable "ai_node_min" { type = number }
variable "ai_node_max" { type = number }
variable "ai_vm_size" { type = string }
variable "ai_subnet_id" { type = string }
variable "acr_id" { type = string }
variable "tags" { type = map(string) }
variable "log_analytics_workspace_id" {
  type    = string
  default = ""
}
