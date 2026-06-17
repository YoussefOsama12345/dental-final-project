import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export const useAuth = () => {
  const {
    user,
    tokens,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,
    initialize,
    login,
    register,
    logout,
    resetPassword,
    resetPasswordComplete,
    verifyEmailConfirm,
    clearError,
    isDoctor,
    checkDoctorStatus,
  } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
  }, [isInitialized, initialize]);

  return {
    user,
    tokens,
    isAuthenticated,
    isLoading,
    isInitialized,
    isDoctor,
    error,
    login,
    register,
    logout,
    resetPassword,
    resetPasswordComplete,
    checkDoctorStatus,
    verifyEmailConfirm,
    clearError,
  };
};
