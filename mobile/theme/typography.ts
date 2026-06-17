import { I18nManager, TextStyle } from 'react-native';

type TypographyStyle = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'>;

const isRTL = I18nManager.isRTL;

export const fontFamily = {
  regular: isRTL ? 'Cairo_400Regular' : 'Mulish_400Regular',
  medium: isRTL ? 'Cairo_500Medium' : 'Mulish_500Medium',
  semiBold: isRTL ? 'Cairo_600SemiBold' : 'Mulish_600SemiBold',
  bold: isRTL ? 'Cairo_700Bold' : 'Mulish_700Bold',
} as const;

export const typography: Record<string, TypographyStyle> = {
  h1: { fontFamily: fontFamily.bold, fontSize: 32, lineHeight: isRTL ? 52 : 40 },
  h2: { fontFamily: fontFamily.bold, fontSize: 24, lineHeight: isRTL ? 40 : 32 },
  h3: { fontFamily: fontFamily.semiBold, fontSize: 20, lineHeight: isRTL ? 36 : 28 },
  h4: { fontFamily: fontFamily.semiBold, fontSize: 18, lineHeight: isRTL ? 32 : 26 },

  bodyLarge: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: isRTL ? 30 : 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: isRTL ? 26 : 22 },
  bodySmall: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: isRTL ? 22 : 18 },

  label: { fontFamily: fontFamily.semiBold, fontSize: 14, lineHeight: isRTL ? 26 : 20 },
  caption: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: isRTL ? 22 : 16 },
  button: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: isRTL ? 30 : 24 },
  buttonSmall: { fontFamily: fontFamily.semiBold, fontSize: 14, lineHeight: isRTL ? 26 : 20 },

  display: { fontFamily: fontFamily.bold, fontSize: 36, lineHeight: isRTL ? 56 : 44 },
};
