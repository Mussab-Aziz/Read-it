/**
 * Theme Barrel Export
 * Import everything theme-related from here.
 */

export { colors, type Colors, type ColorKey } from './colors';
export { 
  fontFamily, 
  fontSize, 
  fontWeight, 
  lineHeight, 
  letterSpacing, 
  textStyles 
} from './typography';
export { 
  spacing, 
  padding, 
  borderRadius, 
  dimensions 
} from './spacing';
export { shadows, type ShadowStyle } from './shadows';

// Convenience re-export of entire theme object
import { colors } from './colors';
import typography from './typography';
import spacingSystem from './spacing';
import { shadows } from './shadows';

const theme = {
  colors,
  ...typography,
  ...spacingSystem,
  shadows,
};

export default theme;
