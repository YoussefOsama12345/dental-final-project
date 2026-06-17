import { STORAGE_KEYS } from '@/constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  isInitialized: boolean;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
  initialize: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  isInitialized: false,

  setMode: (mode: ThemeMode) => {
    set({ mode });
    AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode).catch(() => {});
  },

  toggle: () => {
    const next: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
    set({ mode: next });
    AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, next).catch(() => {});
  },

  initialize: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
      if (stored === 'dark' || stored === 'light') {
        set({ mode: stored, isInitialized: true });
      } else {
        set({ isInitialized: true });
      }
    } catch {
      set({ isInitialized: true });
    }
  },
}));
