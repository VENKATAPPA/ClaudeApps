output "id" { value = azurerm_kubernetes_cluster.main.id }
output "name" { value = azurerm_kubernetes_cluster.main.name }
output "kube_config_raw" {
  value     = azurerm_kubernetes_cluster.main.kube_config_raw
  sensitive = true
}
output "kube_config" { value = azurerm_kubernetes_cluster.main.kube_config[0] }
output "kubelet_identity_object_id" {
  value = azurerm_user_assigned_identity.aks.principal_id
}
output "node_resource_group" {
  value = azurerm_kubernetes_cluster.main.node_resource_group
}
