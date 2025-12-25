/**
 * Typography System
 * Centralized font sizes, weights, and line heights.
 */

import { Platform, TextStyle } from 'react-native';

// Font families
export const fontFamily = {
  regular: Platform.select({
    ios: 'System',
    android: 'Roboto',
  }),
  medium: Platform.select({
    ios: 'System',
    android: 'Roboto-Medium',
  }),
  bold: Platform.select({
    ios: 'System',
    android: 'Roboto-Bold',
  }),
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
  }),
  montserrat: 'Montserrat',
  notoSans: 'Noto Sans',
};

// Font sizes (scaled)
export const fontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
  '5xl': 36,
  display: 96,
} as const;

// Font weights
export const fontWeight = {
  regular: '400' as TextStyle['fontWeight'],
  medium: '500' as TextStyle['fontWeight'],
  semiBold: '600' as TextStyle['fontWeight'],
  bold: '700' as TextStyle['fontWeight'],
  extraBold: '800' as TextStyle['fontWeight'],
};

// Line heights
export const lineHeight = {
  tight: 1.1,
  normal: 1.4,
  relaxed: 1.6,
  loose: 2,
};

// Letter spacing
export const letterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
  wider: 1,
  widest: 2,
};

// Pre-defined text styles
export const textStyles = {
  // Headings
  h1: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.bold,
    letterSpacing: letterSpacing.normal,
  } as TextStyle,
  h2: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    letterSpacing: letterSpacing.normal,
  } as TextStyle,
  h3: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.semiBold,
    letterSpacing: letterSpacing.normal,
  } as TextStyle,
  h4: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semiBold,
    letterSpacing: letterSpacing.normal,
  } as TextStyle,

  // Body text
  body: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
  } as TextStyle,
  bodySmall: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
  } as TextStyle,
  
  // Labels & captions
  label: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  } as TextStyle,
  caption: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
  } as TextStyle,
  tiny: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
  } as TextStyle,

  // Buttons
  button: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semiBold,
  } as TextStyle,
  buttonSmall: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semiBold,
  } as TextStyle,

  // Navigation
  navLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.extraBold,
  } as TextStyle,

  // Logo
  logo: {
    fontSize: fontSize.display,
    fontWeight: fontWeight.regular,
    letterSpacing: letterSpacing.widest,
  } as TextStyle,
  logoSmall: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.regular,
    letterSpacing: 0.72,
  } as TextStyle,
};

export default {
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  textStyles,
};
