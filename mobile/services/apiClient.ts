import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, ENDPOINTS, STORAGE_KEYS } from '@/constants/api';
import type { AuthTokens } from '@/types/models';
import type { ApiError } from '@/types/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const getStoredTokens = async (): Promise<AuthTokens | null> => {
  const [access, refresh] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
    AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
  ]);
  if (access && refresh) return { access, refresh };
  return null;
};

export const storeTokens = async (tokens: AuthTokens): Promise<void> => {
  await Promise.all([
    AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access),
    AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh),
  ]);
};

export const clearTokens = async (): Promise<void> => {
  await Promise.all([
    AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
    AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
    AsyncStorage.removeItem(STORAGE_KEYS.USER),
  ]);
};

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null): void => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (token) resolve(token);
    else reject(error);
  });
  refreshQueue = [];
};

const refreshAccessToken = async (): Promise<string> => {
  const refresh = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  if (!refresh) throw new Error('No refresh token available');

  const response = await axios.post<{ access: string }>(`${API_BASE_URL}${ENDPOINTS.REFRESH}`, {
    refresh,
  });
  const newAccess = response.data.access;
  await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccess);
  return newAccess;
};

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    const url = originalRequest.url ?? '';
    const isAuthEndpoint =
      url.includes(ENDPOINTS.LOGIN) ||
      url.includes(ENDPOINTS.REFRESH) ||
      url.includes(ENDPOINTS.LOGOUT);

    if (isAuthEndpoint) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        refreshQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newToken = await refreshAccessToken();
      processQueue(null, newToken);
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);

      await clearTokens();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export const normalizeError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    const status = error.response?.status;

    if (data?.detail) {
      return { message: data.detail, status };
    }
    if (typeof data === 'object' && data !== null) {
      const fieldErrors: Record<string, string[]> = {};
      let firstMessage = 'An error occurred';
      for (const [key, value] of Object.entries(data)) {
        const messages = Array.isArray(value) ? value.map(String) : [String(value)];
        fieldErrors[key] = messages;
        if (firstMessage === 'An error occurred') {
          firstMessage = `${key}: ${messages[0]}`;
        }
      }
      return { message: firstMessage, errors: fieldErrors, status };
    }
    if (error.message === 'Network Error') {
      return { message: 'Unable to connect to server. Check your connection.', status: 0 };
    }
  }
  if (error instanceof Error) {
    return { message: error.message };
  }
  return { message: 'An unexpected error occurred' };
};

export default apiClient;
