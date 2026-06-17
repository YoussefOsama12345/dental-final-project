export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,

  screenPadding: 20,

  sectionGap: 24,

  cardPadding: 16,

  cardRadius: 16,
  buttonRadius: 12,
  inputRadius: 12,
  pillRadius: 100,

  bottomBarHeight: 100,

  ctaBottom: 40,
} as const;

export type SpacingKey = keyof typeof spacing;
