import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 300000,
});

export default api;

export const scriptApi = {
  generate: (data) =>
    fetch("/api/script/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  getScript: (title) => api.get(`/script/${encodeURIComponent(title)}`),
};

export const storyboardApi = {
  generate: (data) => api.post("/storyboard/generate", data),
  batch: (scenes) => api.post("/storyboard/batch", { scenes }),
  list: () => api.get("/storyboard/"),
};

export const voiceApi = {
  synthesize: (data) => api.post("/voice/synthesize", data),
  listModels: () => api.get("/voice/models"),
  list: () => api.get("/voice/"),
};

export const videoApi = {
  generate: (data) => api.post("/video/generate", data),
  status: (jobId) => api.get(`/video/status/${jobId}`),
  list: () => api.get("/video/list"),
};

export const editorApi = {
  assemble: (data) => api.post("/editor/assemble", data),
  status: (jobId) => api.get(`/editor/status/${jobId}`),
  list: () => api.get("/editor/list"),
};

export const pipelineApi = {
  run: (data) => api.post("/pipeline/run", data),
  jobs: () => api.get("/pipeline/jobs"),
  job: (jobId) => api.get(`/pipeline/jobs/${jobId}`),
};
