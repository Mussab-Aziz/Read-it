/**
 * MenuItem Component
 * Reusable menu list item for profile and settings screens.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronRight, LucideIcon } from 'lucide-react-native';
import { colors, spacing } from '../theme';
import { moderateScale } from '../utils';

export interface MenuItemProps {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  showDivider?: boolean;
  iconColor?: string;
  rightElement?: React.ReactNode;
}

export const MenuItem: React.FC<MenuItemProps> = ({
  icon: Icon,
  label,
  onPress,
  showDivider = false,
  iconColor = colors.text.secondary,
  rightElement,
}) => {
  return (
    <View>
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.container}
        onPress={onPress}
        disabled={!onPress}
      >
        <View style={styles.leftContent}>
          <Icon size={moderateScale(22)} color={iconColor} strokeWidth={1.5} />
          <Text style={styles.label}>{label}</Text>
        </View>
        
        {rightElement || (
          <ChevronRight size={20} color={colors.text.tertiary} />
        )}
      </TouchableOpacity>
      
      {showDivider && <View style={styles.divider} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  label: {
    fontSize: moderateScale(15),
    color: colors.text.primary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
  },
});

export default MenuItem;
