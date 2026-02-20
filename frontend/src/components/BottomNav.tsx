/**
 * Bottom Navigation Component
 * Reusable bottom tab navigation for Reader and Author modes.
 * Features a prominent floating FAB for the Upload action in Author mode.
 * Supports directional slide animations based on tab position.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import {
  Library,
  Flame,
  Home,
  ShoppingBag,
  CircleUserRound,
  Plus,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, dimensions, borderRadius } from '../theme';
import { moderateScale } from '../utils';

export type ReaderTabId = 'Reading' | 'Shorts' | 'Home' | 'Cart' | 'Profile';
export type AuthorTabId = 'Home' | 'Upload' | 'Profile';
export type TabId = ReaderTabId | AuthorTabId;

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<any>;
  screen?: string;
  isFab?: boolean;
}

const READER_TABS: NavItem[] = [
  { id: 'Reading', label: 'Reading', icon: Library, screen: 'ReaderLibrary' },
  { id: 'Shorts', label: 'Shorts', icon: Flame, screen: 'ShortsView' },
  { id: 'Home', label: 'Home', icon: Home, screen: 'HomepageReader' },
  { id: 'Cart', label: 'Cart', icon: ShoppingBag, screen: 'CartPage' },
  { id: 'Profile', label: 'Profile', icon: CircleUserRound, screen: 'ProfilePageForReader' },
];

const AUTHOR_TABS: NavItem[] = [
  { id: 'Home', label: 'Home', icon: Home, screen: 'HomepageAuthor' },
  { id: 'Upload', label: 'Create', icon: Plus, screen: 'UploadBook', isFab: true },
  { id: 'Profile', label: 'Profile', icon: CircleUserRound, screen: 'ProfilePageForAuthor' },
];

// Tab ordering used to decide slide direction
const READER_TAB_ORDER: ReaderTabId[] = ['Reading', 'Shorts', 'Home', 'Cart', 'Profile'];
const AUTHOR_TAB_ORDER: AuthorTabId[] = ['Home', 'Upload', 'Profile'];

/**
 * Given the current active tab and the target tab, returns the correct
 * react-navigation animation: slide_from_right when moving rightward,
 * slide_from_left when moving leftward.
 */
export function getNavAnimation(
  activeTab: TabId,
  targetTab: TabId,
  mode: 'reader' | 'author' = 'reader',
): 'slide_from_left' | 'slide_from_right' | 'default' {
  const order: string[] = mode === 'author' ? AUTHOR_TAB_ORDER : READER_TAB_ORDER;
  const fromIdx = order.indexOf(activeTab as string);
  const toIdx = order.indexOf(targetTab as string);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return 'default';
  return toIdx > fromIdx ? 'slide_from_right' : 'slide_from_left';
}

interface NavButtonProps {
  item: NavItem;
  active: boolean;
  onPress: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ item, active, onPress }) => {
  const IconComponent = item.icon;

  // Floating action button style for Upload/Create in author mode
  if (item.isFab) {
    return (
      <TouchableOpacity
        style={styles.fabWrapper}
        activeOpacity={0.8}
        onPress={onPress}
      >
        <View style={styles.fabButton}>
          <Plus
            size={moderateScale(28)}
            color={colors.black}
            strokeWidth={2.5}
          />
        </View>
        <Text style={styles.fabLabel}>{item.label}</Text>
      </TouchableOpacity>
    );
  }

  const shouldFill = active && item.id === 'Home';

  return (
    <TouchableOpacity
      style={[styles.navItem, active && styles.navItemActive]}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {/* Active pill glow behind icon */}
      {active && <View style={styles.activeGlow} />}

      <View style={[styles.iconWrapper, active && styles.iconWrapperActive]}>
        <IconComponent
          size={moderateScale(active ? 24 : 22)}
          color={active ? colors.primary : colors.text.tertiary}
          strokeWidth={active ? 2.5 : 1.5}
          fill={shouldFill ? colors.primary : 'none'}
        />
      </View>
      <Text
        style={[
          styles.navLabel,
          active ? styles.navLabelActive : styles.navLabelInactive,
        ]}
      >
        {item.label}
      </Text>
      {active && <View style={styles.activeIndicator} />}
    </TouchableOpacity>
  );
};

export interface BottomNavProps {
  activeTab: TabId;
  mode?: 'reader' | 'author';
  onTabPress?: (tab: TabId) => void;
  onNavigate?: (screen: string, animation?: 'slide_from_left' | 'slide_from_right' | 'default') => void;
  onUploadPress?: () => void;
  onReadingPress?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  mode = 'reader',
  onTabPress,
  onNavigate,
  onUploadPress,
  onReadingPress,
}) => {
  const insets = useSafeAreaInsets();
  const tabs = mode === 'author' ? AUTHOR_TABS : READER_TABS;

  const handlePress = (item: NavItem) => {
    // Same tab — no-op
    if (item.id === activeTab) return;

    // In author mode, intercept the Upload tab to show upload options modal
    if (mode === 'author' && item.id === 'Upload' && onUploadPress) {
      onUploadPress();
      return;
    }

    // In reader mode, optionally intercept Reading tab to show reading options modal
    if (mode === 'reader' && item.id === 'Reading' && onReadingPress) {
      onReadingPress();
      return;
    }

    // Compute directional animation
    const animation = getNavAnimation(activeTab, item.id, mode);

    onTabPress?.(item.id);
    if (item.screen && onNavigate) {
      onNavigate(item.screen, animation);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, Platform.OS === 'ios' ? spacing.xs : spacing.sm) },
      ]}
    >
      {tabs.map((item) => (
        <NavButton
          key={item.id}
          item={item}
          active={activeTab === item.id}
          onPress={() => handlePress(item)}
        />
      ))}
    </View>
  );
};

const FAB_SIZE = moderateScale(54);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.06)',
    backgroundColor: colors.background.secondary,
    minHeight: moderateScale(68),
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: spacing.xs,
    position: 'relative',
    borderRadius: borderRadius.lg,
  },
  navItemActive: {
    backgroundColor: 'rgba(243,189,85,0.10)',
  },
  activeGlow: {
    position: 'absolute',
    top: moderateScale(2),
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: 'rgba(243,189,85,0.06)',
  },
  iconWrapper: {
    width: moderateScale(34),
    height: moderateScale(34),
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapperActive: {
    transform: [{ translateY: -2 }],
  },
  navLabel: {
    fontSize: moderateScale(10),
    marginTop: 2,
    letterSpacing: 0.3,
  },
  navLabelActive: {
    fontWeight: '800',
    color: colors.primary,
  },
  navLabelInactive: {
    fontWeight: '500',
    color: colors.text.tertiary,
  },
  activeIndicator: {
    position: 'absolute',
    top: -spacing.sm + 1,
    width: moderateScale(24),
    height: moderateScale(3),
    borderRadius: moderateScale(2),
    backgroundColor: colors.primary,
  },
  // Floating Action Button styles
  fabWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    flex: 1,
    marginTop: -moderateScale(22),
  },
  fabButton: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabLabel: {
    fontSize: moderateScale(10),
    fontWeight: '700',
    color: colors.primary,
    marginTop: 4,
    letterSpacing: 0.3,
  },
});

export default BottomNav;
