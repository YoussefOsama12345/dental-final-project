import { create } from 'zustand';
import apiClient, { normalizeError } from '@/services/apiClient';
import { ENDPOINTS } from '@/constants/api';
import type { PatientProfile, PatientFullHistory, MedicalRecord } from '@/types/models';
import type {
  PaginatedResponse,
  CreatePatientProfileRequest,
  UpdatePatientProfileRequest,
} from '@/types/api';

interface PatientState {
  patientProfile: PatientProfile | null;
  fullHistory: PatientFullHistory | null;
  medicalRecords: MedicalRecord[];
  isLoading: boolean;
  error: string | null;

  fetchMyProfile: () => Promise<PatientProfile | null>;
  createProfile: (data: CreatePatientProfileRequest) => Promise<PatientProfile>;
  updateProfile: (id: number, data: UpdatePatientProfileRequest) => Promise<void>;
  fetchFullHistory: () => Promise<void>;
  fetchMedicalRecords: (profileId: number) => Promise<void>;
  clearError: () => void;
}

export const usePatientStore = create<PatientState>((set) => ({
  patientProfile: null,
  fullHistory: null,
  medicalRecords: [],
  isLoading: false,
  error: null,

  fetchMyProfile: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<PatientProfile>(ENDPOINTS.PATIENT_PROFILES_ME);
      set({ patientProfile: response.data, isLoading: false });
      return response.data;
    } catch (err: any) {
      if (err?.status === 404 || err?.response?.status === 404) {
        set({ patientProfile: null, isLoading: false });
        return null;
      }
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  createProfile: async (data: CreatePatientProfileRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post<PatientProfile>(ENDPOINTS.PATIENT_PROFILES, data);
      set({ patientProfile: response.data, isLoading: false });
      return response.data;
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  updateProfile: async (id: number, data: UpdatePatientProfileRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.patch<PatientProfile>(
        `${ENDPOINTS.PATIENT_PROFILES}${id}/`,
        data
      );
      set({ patientProfile: response.data, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchFullHistory: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<PatientFullHistory>(
        ENDPOINTS.PATIENT_PROFILES_MY_HISTORY
      );
      set({ fullHistory: response.data, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchMedicalRecords: async (profileId: number) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.get<PaginatedResponse<MedicalRecord> | MedicalRecord[]>(
        `${ENDPOINTS.PATIENT_PROFILES}${profileId}/medical_records/`
      );

      const records = Array.isArray(response.data) ? response.data : response.data.results;

      set({ medicalRecords: records, isLoading: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoading: false, error: apiError.message });
      throw apiError;
    }
  },

  clearError: () => set({ error: null }),
}));
