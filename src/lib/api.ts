import axios from "axios";
import toast from "react-hot-toast";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error);

    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    // Show error toast
    toast.error(message);

    return Promise.reject(error);
  }
);

// Documents API
export const documentsApi = {
  getAll: (params?: any) =>
    api.get("/api/admin/documents", { params }).then((res) => res.data),

  getByUid: (uid: string, includeDraft = true) =>
    api
      .get(`/api/admin/documents/${uid}`, {
        params: { draft: includeDraft },
      })
      .then((res) => res.data),

  create: (data: any) =>
    api.post("/api/admin/documents", data).then((res) => res.data),

  update: (uid: string, data: any) =>
    api.put(`/api/admin/documents/${uid}`, data).then((res) => res.data),

  delete: (uid: string) =>
    api.delete(`/api/admin/documents/${uid}`).then((res) => res.data),

  publish: (uid: string) =>
    api.post(`/api/admin/documents/${uid}/publish`).then((res) => res.data),

  unpublish: (uid: string) =>
    api.post(`/api/admin/documents/${uid}/unpublish`).then((res) => res.data),

  search: (query: string, params?: any) =>
    api
      .get("/api/admin/documents", {
        params: { search: query, ...params },
      })
      .then((res) => res.data),
};

// Content Types API
export const contentTypesApi = {
  getAll: () => api.get("/api/admin/content-types").then((res) => res.data),

  getByName: (name: string) =>
    api.get(`/api/admin/content-types/${name}`).then((res) => res.data),

  create: (data: any) =>
    api.post("/api/admin/content-types", data).then((res) => res.data),

  update: (name: string, data: any) =>
    api.put(`/api/admin/content-types/${name}`, data).then((res) => res.data),

  delete: (name: string) =>
    api.delete(`/api/admin/content-types/${name}`).then((res) => res.data),

  getWithDocuments: (name: string, page = 1, limit = 20) =>
    api
      .get(`/api/admin/content-types/${name}`, {
        params: { withDocuments: true, page, limit },
      })
      .then((res) => res.data),
};

// Slices API
export const slicesApi = {
  getAll: () => api.get("/api/admin/slices").then((res) => res.data),

  getByType: (sliceType: string) =>
    api.get(`/api/admin/slices/${sliceType}`).then((res) => res.data),

  create: (data: any) =>
    api.post("/api/admin/slices", data).then((res) => res.data),

  update: (sliceType: string, data: any) =>
    api.put(`/api/admin/slices/${sliceType}`, data).then((res) => res.data),

  delete: (sliceType: string) =>
    api.delete(`/api/admin/slices/${sliceType}`).then((res) => res.data),

  validate: (sliceType: string, data: any) =>
    api
      .post(`/api/admin/slices/${sliceType}/validate`, { data })
      .then((res) => res.data),
};

// Assets API
export const assetsApi = {
  getAll: (params?: any) =>
    api.get("/api/admin/assets", { params }).then((res) => res.data),

  getById: (id: string) =>
    api.get(`/api/admin/assets/${id}`).then((res) => res.data),

  upload: (file: File, altText?: string) => {
    const formData = new FormData();
    formData.append("file", file);
    if (altText) {
      formData.append("altText", altText);
    }

    return api
      .post("/api/admin/assets", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => res.data);
  },

  update: (id: string, data: any) =>
    api.put(`/api/admin/assets/${id}`, data).then((res) => res.data),

  delete: (id: string) =>
    api.delete(`/api/admin/assets/${id}`).then((res) => res.data),

  search: (query: string, params?: any) =>
    api
      .get("/api/admin/assets", {
        params: { search: query, ...params },
      })
      .then((res) => res.data),
};

// Dashboard API
export const dashboardApi = {
  getStats: async () => {
    const [documentsRes, contentTypesRes, slicesRes, assetsRes] =
      await Promise.all([
        documentsApi.getAll({ limit: 100 }),
        contentTypesApi.getAll(),
        slicesApi.getAll(),
        assetsApi.getAll({ limit: 100 }),
      ]);

    const documents = documentsRes.data || [];
    const publishedDocuments = documents.filter(
      (doc: any) => doc.status === "published"
    );
    const draftDocuments = documents.filter(
      (doc: any) => doc.status === "draft"
    );
    const recentDocuments = documents.slice(0, 5);

    return {
      totalDocuments: documents.length,
      publishedDocuments: publishedDocuments.length,
      draftDocuments: draftDocuments.length,
      totalContentTypes: contentTypesRes.data?.length || 0,
      totalSlices: slicesRes.data?.length || 0,
      totalAssets: assetsRes.data?.length || 0,
      recentDocuments,
    };
  },
};

// Public API (for preview)
export const publicApi = {
  getDocument: (uid: string) =>
    api.get(`/api/documents/${uid}`).then((res) => res.data),

  getDocuments: (params?: any) =>
    api.get("/api/documents", { params }).then((res) => res.data),
};
