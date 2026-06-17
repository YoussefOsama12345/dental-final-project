import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { normalizeError } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';
import { ENDPOINTS, STORAGE_KEYS } from '@/constants/api';
import type { User } from '@/types/models';
import type { UpdateUserRequest, ChangePasswordRequest } from '@/types/api';

interface UserState {
  profile: User | null;
  isLoading: boolean;
  error: string | null;

  fetchProfile: () => Promise<void>;
  updateProfile: (data: UpdateUserRequest, onProgress?: (percent: number) => void) => Promise<void>;
  changePassword: (data: ChangePasswordRequest) => Promise<void>;
  deleteAccount: () => Promise<void>;
  clearError: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  isLoading: false,
  error: null,

  fetchProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<User>(ENDPOINTS.USERS_ME);
      const user = response.data;

      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      set({ profile: user, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  updateProfile: async (data: UpdateUserRequest, onProgress) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      if (data.first_name !== undefined) formData.append('first_name', data.first_name);
      if (data.last_name !== undefined) formData.append('last_name', data.last_name);
      if (data.phone_number !== undefined) formData.append('phone_number', data.phone_number);
      if (data.profile_picture !== undefined && data.profile_picture !== null) {
        if (typeof data.profile_picture === 'string') {
          formData.append('profile_picture', data.profile_picture);
        } else {
          formData.append('profile_picture', data.profile_picture as any);
        }
      }
      const response = await apiClient.patch<User>(ENDPOINTS.USERS_UPDATE_ME, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: onProgress
          ? (event) => {
              if (event.total) {
                onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
              }
            }
          : undefined,
      });
      const user = response.data;
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
      // Keep the authenticated user (read across the whole app — home header,
      // profile, etc.) in sync so the new photo/name shows everywhere immediately.
      await useAuthStore.getState().setUser(user);
      set({ profile: user, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  changePassword: async (data: ChangePasswordRequest) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(ENDPOINTS.USERS_CHANGE_PASSWORD, data);
      set({ isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  deleteAccount: async () => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.delete(ENDPOINTS.USERS_DELETE_ME);
      set({ profile: null, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  clearError: () => set({ error: null }),
}));
