import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { darkColors, lightColors, ThemeColors } from './colors';
import { useThemeStore } from '@/store/themeStore';

export const useThemeColors = (): ThemeColors => {
  const mode = useThemeStore((s) => s.mode);
  return mode === 'dark' ? darkColors : lightColors;
};

export const useThemedStyles = <T extends StyleSheet.NamedStyles<T>>(
  createStyles: (c: ThemeColors) => T
): T => {
  const colors = useThemeColors();
  return useMemo(() => createStyles(colors), [colors, createStyles]);
};
