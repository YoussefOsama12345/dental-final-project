import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { storeTokens, clearTokens, normalizeError } from '@/services/apiClient';
import { ENDPOINTS, STORAGE_KEYS } from '@/constants/api';
import type { User, AuthTokens } from '@/types/models';
import type {
  LoginRequest,
  RegisterRequest,
  PasswordResetRequest,
  PasswordResetVerifyRequest,
  PasswordResetCompleteRequest,
  VerifyEmailConfirmRequest,
} from '@/types/api';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  isDoctor: boolean;
  dentistProfileId: number | null;
  error: string | null;

  initialize: () => Promise<void>;
  setUser: (user: User) => Promise<void>;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  checkDoctorStatus: () => Promise<boolean>;
  resetPassword: (data: PasswordResetRequest) => Promise<void>;
  verifyResetOtp: (data: PasswordResetVerifyRequest) => Promise<string>;
  resetPasswordComplete: (data: PasswordResetCompleteRequest) => Promise<void>;
  verifyEmailConfirm: (data: VerifyEmailConfirmRequest) => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  isDoctor: false,
  dentistProfileId: null,
  error: null,

  initialize: async () => {
    try {
      const [accessToken, refreshToken, userJson, isDoctorStr, dentistIdStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.IS_DOCTOR),
        AsyncStorage.getItem(STORAGE_KEYS.DENTIST_PROFILE_ID),
      ]);

      if (accessToken && refreshToken && userJson) {
        const user: User = JSON.parse(userJson);
        const isDoctor = isDoctorStr === 'true';
        const dentistProfileId = dentistIdStr ? parseInt(dentistIdStr, 10) : null;

        set({
          user,
          tokens: { access: accessToken, refresh: refreshToken },
          isAuthenticated: true,
          isDoctor,
          dentistProfileId,
          isInitialized: true,
        });
      } else {
        set({ isInitialized: true });
      }
    } catch {
      set({ isInitialized: true });
    }
  },

  setUser: async (user: User) => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    set({ user });
  },

  login: async (data: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<AuthTokens>(ENDPOINTS.LOGIN, data);
      const tokens = response.data;

      const userResponse = await apiClient.get<User>(ENDPOINTS.USERS_ME, {
        headers: { Authorization: `Bearer ${tokens.access}` },
      });
      const user = userResponse.data;

      await Promise.all([
        storeTokens(tokens),
        AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user)),
      ]);

      set({ user, tokens, isAuthenticated: true, isLoading: false });

      await get().checkDoctorStatus();
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  checkDoctorStatus: async () => {
    try {
      const response = await apiClient.get(ENDPOINTS.DENTIST_PROFILES_ME);
      const profileId = response.data?.id ?? null;

      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.IS_DOCTOR, 'true'),
        profileId
          ? AsyncStorage.setItem(STORAGE_KEYS.DENTIST_PROFILE_ID, String(profileId))
          : AsyncStorage.removeItem(STORAGE_KEYS.DENTIST_PROFILE_ID),
      ]);

      set({ isDoctor: true, dentistProfileId: profileId });
      return true;
    } catch {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.IS_DOCTOR, 'false'),
        AsyncStorage.removeItem(STORAGE_KEYS.DENTIST_PROFILE_ID),
      ]);

      set({ isDoctor: false, dentistProfileId: null });
      return false;
    }
  },

  register: async (data: RegisterRequest) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(ENDPOINTS.USERS, data);
      set({ isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await apiClient.post(ENDPOINTS.LOGOUT).catch(() => {});
    } finally {
      await Promise.all([
        clearTokens(),
        AsyncStorage.removeItem(STORAGE_KEYS.IS_DOCTOR),
        AsyncStorage.removeItem(STORAGE_KEYS.DENTIST_PROFILE_ID),
        AsyncStorage.removeItem(STORAGE_KEYS.DOCTOR_SCHEDULE),
      ]);
      set({
        user: null,
        tokens: null,
        isAuthenticated: false,
        isDoctor: false,
        dentistProfileId: null,
        isLoading: false,
        error: null,
      });
    }
  },

  resetPassword: async (data: PasswordResetRequest) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(ENDPOINTS.PASSWORD_RESET, data);
      set({ isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  verifyResetOtp: async (data: PasswordResetVerifyRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<{ message: string; reset_token: string }>(
        ENDPOINTS.PASSWORD_RESET_VERIFY,
        data
      );
      set({ isLoading: false });
      return response.data.reset_token;
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  resetPasswordComplete: async (data: PasswordResetCompleteRequest) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(ENDPOINTS.PASSWORD_RESET_COMPLETE, data);
      set({ isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  verifyEmailConfirm: async (data: VerifyEmailConfirmRequest) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post(ENDPOINTS.VERIFY_EMAIL_CONFIRM, data);

      const { user } = get();
      if (user) {
        const updatedUser = { ...user, is_email_verified: true };
        await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
        set({ user: updatedUser, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  clearError: () => set({ error: null }),
}));
