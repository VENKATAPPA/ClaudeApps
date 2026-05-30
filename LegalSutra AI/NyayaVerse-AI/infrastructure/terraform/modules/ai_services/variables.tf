variable "prefix" { type = string }
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "openai_sku" { type = string; default = "S0" }
variable "gpt4o_capacity" { type = number; default = 100 }
variable "embedding_capacity" { type = number; default = 120 }
variable "key_vault_id" { type = string }
variable "tags" { type = map(string) }
