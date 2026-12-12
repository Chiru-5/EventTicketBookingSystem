import axios from "axios";
import { clearStoredAuth, getStoredToken } from "./tokenStorage";

const getBaseUrl = (): string => {
  const configured = (globalThis as { __VITE_API_URL__?: string })
    .__VITE_API_URL__;
  return configured && configured.length > 0
    ? configured
    : "http://localhost:5000/api";
};

// Create one reusable Axios instance for backend requests.
const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login") &&
      !error.config?.url?.includes("/auth/register")
    ) {
      if (getStoredToken()) {
        clearStoredAuth();
        window.dispatchEvent(new Event("auth:unauthorized"));
      }
    }
    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (
    error &&
    typeof error === "object" &&
    "isAxiosError" in error &&
    (error as { isAxiosError?: boolean }).isAxiosError
  ) {
    const response = (
      error as { response?: { data?: { message?: unknown } } }
    ).response;
    if (typeof response?.data?.message === "string" && response.data.message) {
      return response.data.message;
    }
  }
  return fallback;
};

export default api;
