import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1',
  timeout: 30000,
});

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sc_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  async err => {
    if (err.response?.status === 401) {
      const refresh = localStorage.getItem('sc_refresh');
      if (refresh) {
        try {
          const { data } = await axios.post(
            `${import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1'}/auth/refresh`,
            { refreshToken: refresh }
          );
          localStorage.setItem('sc_token', data.accessToken);
          err.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return axios(err.config);
        } catch {
          localStorage.removeItem('sc_token');
          localStorage.removeItem('sc_refresh');
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(err);
  }
);

export default api;
