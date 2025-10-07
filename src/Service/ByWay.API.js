import axios from "axios";
import { atom } from "jotai";

const api = axios.create({
  baseURL: "https://mustafa3li-001-site1.qtempurl.com/api",
  headers: {
    "Content-Type": "application/json", // default for JSON; FormData requests will override
  },
});

// Attach latest token before each request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper for FormData requests
//export const postFormData = (url, data) => api.post(url, data);
//export const putFormData = (url, data) => api.put(url, data);

export default api;
export const FILES_BASE_URL = "https://mustafa3li-001-site1.qtempurl.com";
export const instructorsAtom = atom([]);
export const coursesAtom = atom([]);
export const CategoryAtom = atom([]);
