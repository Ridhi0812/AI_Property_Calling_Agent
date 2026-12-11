
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),

  register: (data: {
    full_name: string;
    email: string;
    password: string;
    phone?: string;
  }) => api.post("/auth/register", data),

  me: () => api.get("/auth/me"),

  subscription: () => api.get("/auth/subscription"),
};

export const dashboardAPI = {
  stats: () => api.get("/dashboard/stats"),
};

export const campaignAPI = {
  list: () => api.get("/campaigns/"),

  create: (data: {
    name: string;
    property_location?: string;
    property_type?: string;
    property_details?: string;
    budget?: string;
  }) => api.post("/campaigns/", data),

  get: (id: number) => api.get(`/campaigns/${id}`),

  updateStatus: (id: number, status: string) =>
    api.patch(`/campaigns/${id}/status`, { status }),

  delete: (id: number) => api.delete(`/campaigns/${id}`),
};

export const leadAPI = {
  list: (params?: Record<string, unknown>) =>
    api.get("/leads/", { params }),

  get: (id: number) => api.get(`/leads/${id}`),

  update: (id: number, data: Record<string, unknown>) =>
    api.patch(`/leads/${id}`, data),

  optOut: (id: number) => api.post(`/leads/${id}/opt-out`),

  suppressionList: () => api.get("/leads/suppression/list"),
};

export const uploadAPI = {
  upload: (campaignId: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    return api.post(`/uploads/leads/${campaignId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

export const callAPI = {
  list: () => api.get("/calls/"),

  get: (id: number) => api.get(`/calls/${id}`),

  simulate: (leadId: number) =>
    api.post(`/calls/simulate/${leadId}`),
};

export default api;
