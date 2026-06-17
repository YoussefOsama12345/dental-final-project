import { create } from 'zustand';
import apiClient, { normalizeError } from '@/services/apiClient';
import { ENDPOINTS } from '@/constants/api';
import type { AIResult, DentalAnalysisResult, ScanSeverity } from '@/types/models';
import type { PaginatedResponse } from '@/types/api';

interface AiScanState {
  selectedImageUri: string | null;
  currentResult: DentalAnalysisResult | null;
  isAnalyzing: boolean;

  scanHistory: AIResult[];
  selectedScan: AIResult | null;
  isLoadingHistory: boolean;

  error: string | null;

  setSelectedImage: (uri: string | null) => void;
  setSelectedScan: (scan: AIResult | null) => void;
  analyzeImage: (imageUri: string) => Promise<DentalAnalysisResult>;
  fetchScanHistory: () => Promise<void>;
  fetchScanById: (id: number) => Promise<void>;
  deleteScan: (id: number) => Promise<void>;
  clearCurrentScan: () => void;
  clearError: () => void;
}

export const useAiScanStore = create<AiScanState>((set) => ({
  selectedImageUri: null,
  currentResult: null,
  isAnalyzing: false,
  scanHistory: [],
  selectedScan: null,
  isLoadingHistory: false,
  error: null,

  setSelectedImage: (uri: string | null) =>
    set({ selectedImageUri: uri, currentResult: null, selectedScan: null, error: null }),

  setSelectedScan: (scan: AIResult | null) => set({ selectedScan: scan }),

  analyzeImage: async (imageUri: string) => {
    set({ isAnalyzing: true, error: null, currentResult: null, selectedScan: null });
    try {
      const formData = new FormData();

      const fileName = imageUri.split('/').pop() ?? 'dental_image.jpg';
      const fileExtension = fileName.split('.').pop()?.toLowerCase() ?? 'jpg';
      const mimeType = fileExtension === 'png' ? 'image/png' : 'image/jpeg';

      formData.append('image', {
        uri: imageUri,
        name: fileName,
        type: mimeType,
      } as unknown as Blob);

      const response = await apiClient.post<DentalAnalysisResult>(
        ENDPOINTS.ANALYZE_DENTAL_IMAGE,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 60000,
        }
      );

      const result = response.data;

      set((state) => ({
        currentResult: result,
        scanHistory: [result.ai_result, ...state.scanHistory],
        isAnalyzing: false,
      }));

      return result;
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isAnalyzing: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchScanHistory: async () => {
    set({ isLoadingHistory: true, error: null });
    try {
      const response = await apiClient.get<PaginatedResponse<AIResult> | AIResult[]>(
        ENDPOINTS.AI_RESULTS
      );

      const history = Array.isArray(response.data) ? response.data : response.data.results;

      set({ scanHistory: history, isLoadingHistory: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingHistory: false, error: apiError.message });
      throw apiError;
    }
  },

  fetchScanById: async (id: number) => {
    set({ isLoadingHistory: true, error: null });
    try {
      const response = await apiClient.get<AIResult>(`${ENDPOINTS.AI_RESULTS}${id}/`);
      set({ selectedScan: response.data, isLoadingHistory: false });
    } catch (err) {
      const apiError = normalizeError(err);
      set({ isLoadingHistory: false, error: apiError.message });
      throw apiError;
    }
  },

  deleteScan: async (id: number) => {
    try {
      await apiClient.delete(`${ENDPOINTS.AI_RESULTS}${id}/`);
      set((state) => ({
        scanHistory: state.scanHistory.filter((s) => s.id !== id),
        selectedScan: state.selectedScan?.id === id ? null : state.selectedScan,
      }));
    } catch (err) {
      const apiError = normalizeError(err);
      set({ error: apiError.message });
      throw apiError;
    }
  },

  clearCurrentScan: () => set({ currentResult: null, selectedImageUri: null }),
  clearError: () => set({ error: null }),
}));

export const getSeverityColor = (severity: ScanSeverity): string => {
  switch (severity) {
    case 'green':
      return '#04CF9E';
    case 'yellow':
      return '#F59E0B';
    case 'red':
      return '#EF4444';
  }
};

export const getSeverityScreen = (severity: ScanSeverity): string => {
  switch (severity) {
    case 'green':
      return 'ResultGreen';
    case 'yellow':
      return 'ResultYellow';
    case 'red':
      return 'ResultRed';
  }
};
