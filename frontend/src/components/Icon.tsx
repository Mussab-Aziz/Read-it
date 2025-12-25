/**
 * Standardized Icon Component
 * Using lucide-react-native as the single icon library.
 * This wrapper provides type-safe icon usage.
 */

import React from 'react';
import * as LucideIcons from 'lucide-react-native';
import type { StyleProp } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import { colors } from '../theme';

// Type for all available icons
export type IconName = keyof typeof LucideIcons;

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
  style?: StyleProp<any>;
  /**
   * Any additional props supported by lucide-react-native icons.
   * Useful for accessibility, testID, etc.
   */
  iconProps?: Omit<SvgProps, 'color'>;
}

/**
 * Icon Component
 * Standardized icon component using lucide-react-native.
 * 
 * @example
 * <Icon name="Home" size={24} color={colors.primary} />
 * <Icon name="ChevronLeft" size={28} />
 */
export const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = colors.text.primary,
  strokeWidth = 2,
  fill,
  style,
  iconProps,
}) => {
  const IconComponent = LucideIcons[name] as React.ComponentType<any>;

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in lucide-react-native`);
    return null;
  }

  return (
    <IconComponent
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      fill={fill}
      style={style}
      {...iconProps}
    />
  );
};

export default Icon;
