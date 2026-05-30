{{/*
Expand the name of the chart.
*/}}
{{- define "nyayaone.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Create a default fully qualified app name.
*/}}
{{- define "nyayaone.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
Common labels
*/}}
{{- define "nyayaone.labels" -}}
helm.sh/chart: {{ include "nyayaone.chart" . }}
{{ include "nyayaone.selectorLabels" . }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.nyayaone.ai/environment: {{ .Values.global.env | default "production" }}
{{- end }}

{{/*
Selector labels
*/}}
{{- define "nyayaone.selectorLabels" -}}
app.kubernetes.io/name: {{ include "nyayaone.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
Chart label
*/}}
{{- define "nyayaone.chart" -}}
{{- printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
Service image tag — use global.image.tag or Chart.AppVersion
*/}}
{{- define "nyayaone.imageTag" -}}
{{- .Values.global.image.tag | default .Chart.AppVersion }}
{{- end }}

{{/*
Common environment variables injected into all services
*/}}
{{- define "nyayaone.commonEnv" -}}
- name: ASPNETCORE_ENVIRONMENT
  value: {{ if eq .Values.global.env "production" }}Production{{ else }}Staging{{ end }}
- name: AZURE_CLIENT_ID
  valueFrom:
    fieldRef:
      fieldPath: metadata.annotations['azure.workload.identity/client-id']
- name: AZURE_KEYVAULT_NAME
  value: {{ .Values.config.azure.keyVaultName | quote }}
- name: ConnectionStrings__Redis
  value: {{ printf "%s:%d,ssl=%t,abortConnect=false" .Values.config.redis.host (.Values.config.redis.port | int) .Values.config.redis.tls | quote }}
- name: OTEL_EXPORTER_OTLP_ENDPOINT
  value: "http://jaeger-collector:4317"
- name: OTEL_SERVICE_NAME
  value: {{ .Chart.Name | quote }}
{{- end }}
