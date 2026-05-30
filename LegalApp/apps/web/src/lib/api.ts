import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://api.nyayaone.ai";
const AI_BASE_URL = process.env.NEXT_PUBLIC_AI_URL ?? "https://ai.nyayaone.ai";

function createApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      "Content-Type": "application/json",
      "X-App-Version": process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0",
    },
  });

  client.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("nyayaone-auth");
      if (stored) {
        try {
          const { state } = JSON.parse(stored);
          if (state?.token) {
            config.headers.Authorization = `Bearer ${state.token}`;
          }
        } catch {
          // ignore parse errors
        }
      }
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      if (error.response?.status === 401) {
        if (typeof window !== "undefined") {
          window.location.href = "/auth/login";
        }
      }
      return Promise.reject(error);
    }
  );

  return client;
}

export const apiClient = createApiClient(API_BASE_URL);
export const aiClient = createApiClient(AI_BASE_URL);

// ─── Case API ─────────────────────────────────────────────────────────────────

export const caseApi = {
  list: (params?: Record<string, unknown>) =>
    apiClient.get("/api/v1/cases", { params }),
  get: (id: string) => apiClient.get(`/api/v1/cases/${id}`),
  create: (data: unknown) => apiClient.post("/api/v1/cases", data),
  update: (id: string, data: unknown) => apiClient.put(`/api/v1/cases/${id}`, data),
  delete: (id: string) => apiClient.delete(`/api/v1/cases/${id}`),
  getHearings: (caseId: string) => apiClient.get(`/api/v1/cases/${caseId}/hearings`),
  getTimeline: (caseId: string) => apiClient.get(`/api/v1/cases/${caseId}/timeline`),
  generateAISummary: (caseId: string) =>
    aiClient.post(`/api/v1/cases/${caseId}/ai-summary`),
};

// ─── eDiscovery API ───────────────────────────────────────────────────────────

export const discoveryApi = {
  listProjects: () => apiClient.get("/api/v1/discovery/projects"),
  getProject: (id: string) => apiClient.get(`/api/v1/discovery/projects/${id}`),
  createProject: (data: unknown) => apiClient.post("/api/v1/discovery/projects", data),
  listDocuments: (projectId: string, params?: Record<string, unknown>) =>
    apiClient.get(`/api/v1/discovery/projects/${projectId}/documents`, { params }),
  getDocument: (id: string) => apiClient.get(`/api/v1/discovery/documents/${id}`),
  reviewDocument: (id: string, decision: unknown) =>
    apiClient.post(`/api/v1/discovery/documents/${id}/review`, decision),
  batchReview: (ids: string[], decision: unknown) =>
    apiClient.post("/api/v1/discovery/documents/batch-review", { ids, decision }),
  runAIAnalysis: (projectId: string) =>
    aiClient.post(`/api/v1/discovery/projects/${projectId}/ai-analyze`),
  exportProduction: (projectId: string, config: unknown) =>
    apiClient.post(`/api/v1/discovery/projects/${projectId}/produce`, config),
};

// ─── Evidence API ─────────────────────────────────────────────────────────────

export const evidenceApi = {
  list: (params?: Record<string, unknown>) =>
    apiClient.get("/api/v1/evidence", { params }),
  get: (id: string) => apiClient.get(`/api/v1/evidence/${id}`),
  upload: (formData: FormData, onProgress?: (progress: number) => void) =>
    apiClient.post("/api/v1/evidence/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (event.total && onProgress) {
          onProgress(Math.round((event.loaded * 100) / event.total));
        }
      },
    }),
  getChainOfCustody: (id: string) =>
    apiClient.get(`/api/v1/evidence/${id}/chain-of-custody`),
  verifyHash: (id: string) => apiClient.post(`/api/v1/evidence/${id}/verify`),
  getAIAnalysis: (id: string) => apiClient.get(`/api/v1/evidence/${id}/ai-analysis`),
  triggerAIAnalysis: (id: string) =>
    aiClient.post(`/api/v1/evidence/${id}/analyze`),
};

// ─── Investigation API ────────────────────────────────────────────────────────

export const investigationApi = {
  list: () => apiClient.get("/api/v1/investigations"),
  get: (id: string) => apiClient.get(`/api/v1/investigations/${id}`),
  create: (data: unknown) => apiClient.post("/api/v1/investigations", data),
  getEntityGraph: (id: string) =>
    apiClient.get(`/api/v1/investigations/${id}/entity-graph`),
  generateReport: (id: string) =>
    aiClient.post(`/api/v1/investigations/${id}/generate-report`),
  addSubject: (investigationId: string, subject: unknown) =>
    apiClient.post(`/api/v1/investigations/${investigationId}/subjects`, subject),
};

// ─── AI Copilot API ───────────────────────────────────────────────────────────

export const copilotApi = {
  chat: (sessionId: string, message: string, context: string[]) =>
    aiClient.post("/api/v1/copilot/chat", { sessionId, message, context }),
  chatStream: (sessionId: string, message: string, context: string[]) =>
    `${AI_BASE_URL}/api/v1/copilot/chat/stream?sessionId=${sessionId}`,
  generateDocument: (type: string, context: unknown) =>
    aiClient.post("/api/v1/copilot/generate-document", { type, context }),
  summarize: (content: string, type: string) =>
    aiClient.post("/api/v1/copilot/summarize", { content, type }),
};

// ─── Legal Research API ───────────────────────────────────────────────────────

export const researchApi = {
  search: (query: string, filters?: Record<string, unknown>) =>
    aiClient.post("/api/v1/research/search", { query, ...filters }),
  getJudgment: (id: string) => apiClient.get(`/api/v1/research/judgments/${id}`),
  semanticSearch: (query: string) =>
    aiClient.post("/api/v1/research/semantic-search", { query }),
  getPrecedents: (caseId: string) =>
    aiClient.get(`/api/v1/research/precedents?caseId=${caseId}`),
  translateJudgment: (id: string, targetLanguage: string) =>
    aiClient.post(`/api/v1/research/judgments/${id}/translate`, { targetLanguage }),
};

// ─── Compliance API ───────────────────────────────────────────────────────────

export const complianceApi = {
  listFrameworks: () => apiClient.get("/api/v1/compliance/frameworks"),
  getFramework: (id: string) => apiClient.get(`/api/v1/compliance/frameworks/${id}`),
  getControls: (frameworkId: string) =>
    apiClient.get(`/api/v1/compliance/frameworks/${frameworkId}/controls`),
  updateControl: (controlId: string, data: unknown) =>
    apiClient.put(`/api/v1/compliance/controls/${controlId}`, data),
  analyzeContract: (file: FormData) =>
    aiClient.post("/api/v1/compliance/analyze-contract", file, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getViolations: () => apiClient.get("/api/v1/compliance/violations"),
};

// ─── Audit API ────────────────────────────────────────────────────────────────

export const auditApi = {
  getLogs: (params?: Record<string, unknown>) =>
    apiClient.get("/api/v1/audit/logs", { params }),
  exportLogs: (params: Record<string, unknown>) =>
    apiClient.post("/api/v1/audit/export", params, { responseType: "blob" }),
};
