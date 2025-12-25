/**
 * Centralized Color Palette
 * All colors used throughout the app should be imported from here.
 * This ensures consistency and makes theme changes easy.
 */

export const colors = {
  // Primary colors
  primary: '#F3BD55',        // Main gold/yellow accent
  primaryDark: '#D4AF37',    // Darker gold variant
  primaryLight: '#FDBA36',   // Lighter gold variant

  // Background colors
  background: {
    primary: '#3A3A3A',      // Main app background
    secondary: '#2A2A2A',    // Cards, elevated surfaces
    tertiary: '#1A1A1A',     // Darker sections (like PayoutHistory)
    card: '#4A4A4A',         // Card backgrounds
  },

  // Text colors
  text: {
    primary: '#FDFCF7',      // Main text color (off-white)
    secondary: '#D9D9D9',    // Secondary text
    tertiary: '#999999',     // Muted text
    placeholder: '#CACACA',  // Input placeholders
    dark: '#000000',         // Dark text on light backgrounds
    muted: '#919191',        // Even more muted text
  },

  // UI Element colors
  border: {
    primary: '#555555',      // Default border
    light: '#CCCCCC',        // Light borders
    gold: '#F3BD55',         // Accent borders
  },

  // Status colors
  status: {
    success: '#4ADE80',      // Green for success states
    error: '#EF4444',        // Red for errors
    warning: '#F59E0B',      // Orange for warnings
    info: '#3B82F6',         // Blue for info
  },

  // Button colors
  button: {
    primary: '#F3BD55',      // Primary button background
    secondary: '#FFFFFF',    // Secondary button background
    disabled: '#666666',     // Disabled button background
    text: {
      primary: '#000000',    // Text on primary button
      secondary: '#000000',  // Text on secondary button
      disabled: '#999999',   // Disabled button text
    },
  },

  // Social media brand colors
  social: {
    facebook: '#1877F2',
    google: '#DB4437',
  },

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(0, 0, 0, 0.5)',
  divider: 'rgba(253, 252, 247, 0.2)',
} as const;

// Type for color values
export type ColorKey = keyof typeof colors;
export type Colors = typeof colors;

export default colors;
