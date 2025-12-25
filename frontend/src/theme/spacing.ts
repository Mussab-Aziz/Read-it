/**
 * Spacing System
 * Consistent spacing values throughout the app.
 * Uses a 4px base unit for harmonious spacing.
 */

export const spacing = {
  none: 0,
  xs: 4,      // 4px
  sm: 8,      // 8px
  md: 12,     // 12px
  lg: 16,     // 16px
  xl: 20,     // 20px
  '2xl': 24,  // 24px
  '3xl': 32,  // 32px
  '4xl': 40,  // 40px
  '5xl': 48,  // 48px
  '6xl': 64,  // 64px
  '7xl': 80,  // 80px
} as const;

// Padding presets for common use cases
export const padding = {
  screen: {
    horizontal: spacing.lg,    // 16px - standard screen padding
    vertical: spacing.xl,      // 20px
  },
  card: {
    horizontal: spacing.lg,
    vertical: spacing.md,
  },
  button: {
    horizontal: spacing['2xl'],
    vertical: spacing.md,
  },
  input: {
    horizontal: spacing.lg,
    vertical: spacing.md,
  },
};

// Border radius values
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const;

// Common dimensions
export const dimensions = {
  // Touch targets (minimum 44px for accessibility)
  touchTarget: 44,
  minTouchTarget: 48,
  
  // Icons
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  iconXl: 28,
  icon2xl: 32,
  
  // Avatar
  avatarSm: 40,
  avatarMd: 60,
  avatarLg: 100,
  
  // Button heights
  buttonSm: 36,
  buttonMd: 48,
  buttonLg: 56,
  buttonXl: 65,
  
  // Input heights
  inputHeight: 50,
  
  // Header
  headerHeight: 56,
  
  // Bottom nav
  bottomNavHeight: 60,
  
  // Book cards
  bookCardWidth: 141,
  bookCardHeight: 182,
  bookCardSmallWidth: 118,
  bookCardSmallHeight: 153,
};

export default {
  spacing,
  padding,
  borderRadius,
  dimensions,
};
