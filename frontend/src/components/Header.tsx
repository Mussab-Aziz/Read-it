/**
 * Reusable Header Component
 * Standard header with back button, title, and optional right action.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, X } from 'lucide-react-native';
import { colors, spacing, dimensions } from '../theme';
import { moderateScale } from '../utils';

type HeaderVariant = 'default' | 'modal';

export interface HeaderProps {
  title?: string;
  onBack?: () => void;
  onClose?: () => void;
  rightAction?: React.ReactNode;
  variant?: HeaderVariant;
  showBorder?: boolean;
  transparent?: boolean;
  style?: ViewStyle;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  onClose,
  rightAction,
  variant = 'default',
  showBorder = false,
  transparent = false,
  style,
}) => {
  const isModal = variant === 'modal';
  const hasLeftAction = Boolean(onBack || onClose);

  return (
    <View
      style={[
        styles.container,
        showBorder && styles.withBorder,
        transparent && styles.transparent,
        style,
      ]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={transparent ? 'transparent' : colors.background.primary}
      />

      {/* Left Action */}
      <View style={styles.leftContainer}>
        {onBack && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ArrowLeft size={28} color={colors.text.primary} strokeWidth={2} />
          </TouchableOpacity>
        )}
        {onClose && (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={onClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <X size={28} color={colors.text.primary} />
          </TouchableOpacity>
        )}
        {!hasLeftAction && <View style={styles.iconPlaceholder} />}
      </View>

      {/* Title */}
      {title && (
        <Text
          style={styles.title}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>
      )}

      {/* Right Action */}
      <View style={styles.rightContainer}>
        {rightAction || <View style={styles.iconPlaceholder} />}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: dimensions.headerHeight,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background.primary,
  },
  withBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.primary,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  leftContainer: {
    minWidth: moderateScale(40),
    alignItems: 'flex-start',
  },
  rightContainer: {
    minWidth: moderateScale(40),
    alignItems: 'flex-end',
  },
  iconPlaceholder: {
    width: moderateScale(28),
    height: moderateScale(28),
  },
  iconButton: {
    padding: spacing.xs,
  },
  title: {
    flex: 1,
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginHorizontal: spacing.sm,
  },
});

export default Header;
