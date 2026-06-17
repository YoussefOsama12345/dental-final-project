export const lightColors = {
  background: '#FFFFFF',

  backgroundSecondary: '#F8FAFC',

  surface: '#FFFFFF',

  surfaceElevated: '#FFFFFF',

  textPrimary: '#1F2937',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',

  textOnBrand: '#FFFFFF',

  gradientPrimary: ['#0EA5E9', '#10B981'] as const,

  gradientBrand: ['#0095CF', '#04CF9E'] as const,

  gradientAlt: ['#06B6D4', '#10B981'] as const,

  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  borderCard: '#E2E8F0',

  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',

  brand: '#0095CF',
  brandAccent: '#04CF9E',

  // Tinted surfaces (adapt per theme) — used for soft brand/status backgrounds
  brandSurface: '#F0F9FF',
  brandSurfaceBorder: '#E0F2FE',
  successSurface: '#F0FDFA',
  successSurfaceBorder: '#99F6E4',
  successText: '#0D9488',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  overlay: 'rgba(0,0,0,0.5)',
} as const;

export const darkColors = {
  background: '#141414',

  backgroundSecondary: '#1F1F1F',

  surface: '#262626',

  surfaceElevated: '#333333',

  textPrimary: '#F5F5F5',
  textSecondary: '#B0B0B0',
  textTertiary: '#808080',

  textOnBrand: '#FFFFFF',

  gradientPrimary: ['#0EA5E9', '#10B981'] as const,

  gradientBrand: ['#0095CF', '#04CF9E'] as const,

  gradientAlt: ['#06B6D4', '#10B981'] as const,

  border: '#383838',
  borderLight: '#2A2A2A',
  borderCard: '#303030',

  error: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',

  brand: '#0095CF',
  brandAccent: '#04CF9E',

  // Tinted surfaces (adapt per theme) — used for soft brand/status backgrounds
  brandSurface: 'rgba(4,207,158,0.10)',
  brandSurfaceBorder: 'rgba(4,207,158,0.28)',
  successSurface: 'rgba(16,185,129,0.12)',
  successSurfaceBorder: 'rgba(16,185,129,0.32)',
  successText: '#2DD4BF',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  overlay: 'rgba(0,0,0,0.7)',
} as const;

export const colors = lightColors;

type ThemeColorValue<Value> = Value extends readonly [string, string]
  ? readonly [string, string]
  : string;

export type ThemeColors = {
  readonly [Key in keyof typeof lightColors]: ThemeColorValue<(typeof lightColors)[Key]>;
};
export type ColorKey = keyof ThemeColors;
