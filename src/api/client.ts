import axios from "axios";

const API_BASE_URL = "/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Documents API
export const documentsApi = {
  getAll: (params?: any) => api.get("/documents", { params }),
  getByUid: (uid: string) => api.get(`/documents/${uid}`),
  create: (data: any) => api.post("/documents", data),
  update: (uid: string, data: any) => api.put(`/documents/${uid}`, data),
  delete: (uid: string) => api.delete(`/documents/${uid}`),
};

// Content Types API
export const contentTypesApi = {
  getAll: () => api.get("/content-types"),
  getByName: (name: string) => api.get(`/content-types/${name}`),
  create: (data: any) => api.post("/content-types", data),
  update: (name: string, data: any) => api.put(`/content-types/${name}`, data),
  delete: (name: string) => api.delete(`/content-types/${name}`),
};

// Slices API
export const slicesApi = {
  getAll: () => api.get("/slices"),
  getByType: (sliceType: string) => api.get(`/slices/${sliceType}`),
  create: (data: any) => api.post("/slices", data),
  update: (sliceType: string, data: any) =>
    api.put(`/slices/${sliceType}`, data),
  delete: (sliceType: string) => api.delete(`/slices/${sliceType}`),
};
