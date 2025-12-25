/**
 * Responsive Utilities
 * Helper functions for creating responsive layouts.
 */

import { Dimensions, PixelRatio, Platform, ScaledSize } from 'react-native';

// Get initial dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions (iPhone 8/SE reference)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 667;

// Calculate scale factors
const widthScale = SCREEN_WIDTH / BASE_WIDTH;
const heightScale = SCREEN_HEIGHT / BASE_HEIGHT;

/**
 * Scale a size based on screen width.
 * Use for horizontal dimensions, font sizes, margins, paddings.
 */
export const scale = (size: number): number => {
  return Math.round(size * widthScale);
};

/**
 * Scale a size based on screen height.
 * Use for vertical dimensions when proportional height is needed.
 */
export const verticalScale = (size: number): number => {
  return Math.round(size * heightScale);
};

/**
 * Moderate scale - less aggressive scaling for elements that
 * shouldn't grow/shrink too much (like padding, font sizes).
 * @param size - The base size to scale
 * @param factor - How much of the scale factor to apply (0-1). Default 0.5
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  return Math.round(size + (scale(size) - size) * factor);
};

/**
 * Get percentage of screen width
 */
export const wp = (percentage: number): number => {
  return Math.round((percentage / 100) * SCREEN_WIDTH);
};

/**
 * Get percentage of screen height
 */
export const hp = (percentage: number): number => {
  return Math.round((percentage / 100) * SCREEN_HEIGHT);
};

/**
 * Normalize font size across different pixel densities
 */
export const normalizeFontSize = (size: number): number => {
  const newSize = scale(size);
  if (Platform.OS === 'ios') {
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  }
  return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2;
};

/**
 * Check if device is a tablet
 */
export const isTablet = (): boolean => {
  const ratio = SCREEN_HEIGHT / SCREEN_WIDTH;
  return (
    (Platform.OS === 'ios' && ratio < 1.6) ||
    (Platform.OS === 'android' && ratio < 1.4)
  );
};

/**
 * Check if device has small screen
 */
export const isSmallDevice = (): boolean => {
  return SCREEN_WIDTH < 375;
};

/**
 * Get current screen dimensions (reactive)
 */
export const getScreenDimensions = (): ScaledSize => {
  return Dimensions.get('window');
};

/**
 * Screen breakpoints
 */
export const breakpoints = {
  small: 320,
  medium: 375,
  large: 414,
  xLarge: 768,  // Tablet
} as const;

/**
 * Get responsive value based on screen size
 */
export const responsive = <T>(
  small: T,
  medium: T,
  large?: T,
  xLarge?: T
): T => {
  if (SCREEN_WIDTH >= breakpoints.xLarge && xLarge !== undefined) {
    return xLarge;
  }
  if (SCREEN_WIDTH >= breakpoints.large && large !== undefined) {
    return large;
  }
  if (SCREEN_WIDTH >= breakpoints.medium) {
    return medium;
  }
  return small;
};

// Export screen dimensions for convenience
export const screen = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isSmall: isSmallDevice(),
  isTablet: isTablet(),
};

export default {
  scale,
  verticalScale,
  moderateScale,
  wp,
  hp,
  normalizeFontSize,
  isTablet,
  isSmallDevice,
  getScreenDimensions,
  breakpoints,
  responsive,
  screen,
};
