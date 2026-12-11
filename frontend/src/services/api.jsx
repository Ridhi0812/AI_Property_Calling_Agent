
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: JWT token attach karta hai
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Response interceptor: Authentication aur subscription errors handle karta hai
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const detail = error.response?.data?.detail;

    // 401 Unauthorized
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    // 403 Subscription / Trial Expiry
    if (status === 403) {
      const subscriptionErrorCodes = [
        "TRIAL_EXPIRED",
        "SUBSCRIPTION_EXPIRED",
        "SUBSCRIPTION_REQUIRED",
      ];

      const errorCode =
        typeof detail === "object" ? detail?.code : null;

      if (
        subscriptionErrorCodes.includes(errorCode) &&
        window.location.pathname !== "/subscription"
      ) {
        window.location.href = "/subscription";
      }
    }

    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  login: (email, password) =>
    api.post("/auth/login", { email, password }),

  register: (data) => api.post("/auth/register", data),

  me: () => api.get("/auth/me"),

  subscription: () => api.get("/auth/subscription"),
};

// Dashboard APIs
export const dashboardAPI = {
  stats: () => api.get("/dashboard/stats"),
};

// Campaign APIs
export const campaignAPI = {
  list: () => api.get("/campaigns/"),

  create: (data) => api.post("/campaigns/", data),

  get: (id) => api.get(`/campaigns/${id}`),

  updateStatus: (id, status) =>
    api.patch(`/campaigns/${id}/status`, { status }),

  delete: (id) => api.delete(`/campaigns/${id}`),
};

// Lead APIs
export const leadAPI = {
  list: (params) => api.get("/leads/", { params }),

  get: (id) => api.get(`/leads/${id}`),

  update: (id, data) => api.patch(`/leads/${id}`, data),

  optOut: (id) => api.post(`/leads/${id}/opt-out`),

  suppressionList: () => api.get("/leads/suppression/list"),
};

// Excel Upload APIs
export const uploadAPI = {
  upload: (campaignId, file) => {
    const formData = new FormData();

    formData.append("file", file);

    return api.post(`/uploads/leads/${campaignId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

// Call APIs
export const callAPI = {
  list: () => api.get("/calls/"),

  get: (id) => api.get(`/calls/${id}`),

  simulate: (leadId) => api.post(`/calls/simulate/${leadId}`),
};

export default api;
