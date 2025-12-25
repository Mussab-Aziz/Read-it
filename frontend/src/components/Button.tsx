/**
 * Reusable Button Component
 * Supports primary, secondary, outline, and ghost variants.
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
} from 'react-native';
import { colors, borderRadius, dimensions } from '../theme';
import { moderateScale } from '../utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

// Style mappings for type-safe dynamic access
const variantStyles: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: colors.button.primary },
  secondary: { backgroundColor: colors.button.secondary, borderWidth: 1, borderColor: 'rgba(232, 232, 228, 0.16)' },
  outline: { backgroundColor: colors.transparent, borderWidth: 2, borderColor: colors.primary },
  ghost: { backgroundColor: colors.transparent },
};

const variantTextStyles: Record<ButtonVariant, TextStyle> = {
  primary: { color: colors.button.text.primary },
  secondary: { color: colors.button.text.secondary },
  outline: { color: colors.primary },
  ghost: { color: colors.primary },
};

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  sm: { height: dimensions.buttonSm, paddingHorizontal: moderateScale(16) },
  md: { height: dimensions.buttonMd, paddingHorizontal: moderateScale(20) },
  lg: { height: dimensions.buttonLg, paddingHorizontal: moderateScale(24) },
};

const sizeTextStyles: Record<ButtonSize, TextStyle> = {
  sm: { fontSize: moderateScale(14) },
  md: { fontSize: moderateScale(16) },
  lg: { fontSize: moderateScale(20) },
};

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  icon,
  iconPosition = 'left',
  style,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const buttonStyles: ViewStyle[] = [
    styles.base,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && styles.fullWidth,
    isDisabled && styles.disabled,
    style as ViewStyle,
  ].filter(Boolean) as ViewStyle[];

  const textStyles: TextStyle[] = [
    styles.text,
    variantTextStyles[variant],
    sizeTextStyles[size],
    isDisabled && styles.disabledText,
  ].filter(Boolean) as TextStyle[];

  const getLoadingColor = () => {
    switch (variant) {
      case 'primary':
        return colors.black;
      case 'secondary':
        return colors.black;
      case 'outline':
      case 'ghost':
        return colors.primary;
      default:
        return colors.black;
    }
  };

  return (
    <TouchableOpacity
      style={buttonStyles}
      disabled={isDisabled}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={getLoadingColor()} />
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          <Text style={textStyles}>{title}</Text>
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    gap: moderateScale(8),
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontWeight: '600',
  },
  disabledText: {
    color: colors.button.text.disabled,
  },
});

export default Button;
