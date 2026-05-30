@description('Deployment environment')
@allowed(['development', 'staging', 'production'])
param environment string = 'development'

@description('Azure region')
param location string = resourceGroup().location

@description('SQL admin password')
@secure()
param sqlAdminPassword string

@description('JWT secret')
@secure()
param jwtSecret string

var prefix = 'smartcity'
var nameSuffix = '${prefix}-${environment}'
var tags = { Project: 'EcoRoadVision', Environment: environment, ManagedBy: 'Bicep' }

// ── Container Registry ────────────────────────────────────────────────────────
resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: '${prefix}${environment}acr'
  location: location
  tags: tags
  sku: { name: environment == 'production' ? 'Premium' : 'Basic' }
  properties: { adminUserEnabled: false }
}

// ── Log Analytics ─────────────────────────────────────────────────────────────
resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${nameSuffix}-law'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

// ── Application Insights ──────────────────────────────────────────────────────
resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: '${nameSuffix}-appi'
  location: location
  tags: tags
  kind: 'web'
  properties: {
    Application_Type: 'web'
    WorkspaceResourceId: logAnalytics.id
    IngestionMode: 'LogAnalytics'
  }
}

// ── AKS ───────────────────────────────────────────────────────────────────────
resource aks 'Microsoft.ContainerService/managedClusters@2024-02-01' = {
  name: '${nameSuffix}-aks'
  location: location
  tags: tags
  identity: { type: 'SystemAssigned' }
  properties: {
    dnsPrefix: nameSuffix
    agentPoolProfiles: [
      {
        name: 'system'
        count: environment == 'production' ? 3 : 2
        vmSize: environment == 'production' ? 'Standard_D8s_v3' : 'Standard_D4s_v3'
        mode: 'System'
        enableAutoScaling: true
        minCount: 1
        maxCount: environment == 'production' ? 10 : 3
        osDiskSizeGB: 100
      }
    ]
    networkProfile: {
      networkPlugin: 'azure'
      networkPolicy: 'calico'
      loadBalancerSku: 'standard'
    }
    addonProfiles: {
      omsagent: {
        enabled: true
        config: { logAnalyticsWorkspaceResourceID: logAnalytics.id }
      }
      azureKeyVaultSecretsProvider: { enabled: true }
    }
  }
}

// ── SQL Server ────────────────────────────────────────────────────────────────
resource sqlServer 'Microsoft.Sql/servers@2023-05-01-preview' = {
  name: '${nameSuffix}-sql'
  location: location
  tags: tags
  properties: {
    administratorLogin: 'smartcityadmin'
    administratorLoginPassword: sqlAdminPassword
    minimalTlsVersion: '1.2'
    publicNetworkAccess: 'Enabled'
  }
}

resource sqlDb 'Microsoft.Sql/servers/databases@2023-05-01-preview' = {
  parent: sqlServer
  name: 'SmartCityDB'
  location: location
  tags: tags
  sku: { name: environment == 'production' ? 'S4' : 'S2', tier: 'Standard' }
  properties: {
    collation: 'SQL_Latin1_General_CP1_CI_AS'
    maxSizeBytes: environment == 'production' ? 107374182400 : 10737418240
  }
}

resource sqlFirewallAllAzure 'Microsoft.Sql/servers/firewallRules@2023-05-01-preview' = {
  parent: sqlServer
  name: 'AllowAzureServices'
  properties: { startIpAddress: '0.0.0.0', endIpAddress: '0.0.0.0' }
}

// ── Storage Account ───────────────────────────────────────────────────────────
resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: '${prefix}${environment}stor'
  location: location
  tags: tags
  sku: { name: environment == 'production' ? 'Standard_GRS' : 'Standard_LRS' }
  kind: 'StorageV2'
  properties: { minimumTlsVersion: 'TLS1_2', allowBlobPublicAccess: false, supportsHttpsTrafficOnly: true }
}

// ── Key Vault ─────────────────────────────────────────────────────────────────
resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: '${prefix}-${environment}-kv'
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: { family: 'A', name: 'standard' }
    enableSoftDelete: true
    softDeleteRetentionInDays: 90
    enablePurgeProtection: environment == 'production' ? true : null
    enableRbacAuthorization: true
  }
}

// ── Service Bus ───────────────────────────────────────────────────────────────
resource serviceBus 'Microsoft.ServiceBus/namespaces@2022-10-01-preview' = {
  name: '${nameSuffix}-sb'
  location: location
  tags: tags
  sku: { name: 'Standard', tier: 'Standard' }
}

resource aiQueue 'Microsoft.ServiceBus/namespaces/queues@2022-10-01-preview' = {
  parent: serviceBus
  name: 'smartcity-ai-queue'
  properties: { maxDeliveryCount: 5 }
}

// ── Outputs ───────────────────────────────────────────────────────────────────
output acrLoginServer   string = acr.properties.loginServer
output aksName          string = aks.name
output sqlServerFqdn    string = sqlServer.properties.fullyQualifiedDomainName
output storageAccountName string = storage.name
output keyVaultUri      string = keyVault.properties.vaultUri
output appInsightsConnString string = appInsights.properties.ConnectionString
