export { useAuthStore } from './authStore';
export { useUserStore } from './userStore';
export { useDoctorStore } from './doctorStore';
export { useAppointmentStore } from './appointmentStore';
export { useAiScanStore } from './aiScanStore';
export { usePatientStore } from './patientStore';
export { useThemeStore } from './themeStore';
export { useLanguageStore } from './languageStore';
export type { AppLanguage } from './languageStore';

export interface AsyncSlice {
  isLoading: boolean;
  error: string | null;
}

export const createAsyncSlice = (): AsyncSlice => ({
  isLoading: false,
  error: null,
});
