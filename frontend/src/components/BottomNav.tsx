/**
 * Bottom Navigation Component
 * Reusable bottom tab navigation for Reader and Author modes.
 * Features a prominent floating FAB for the Upload action in Author mode.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import {
  BookOpen,
  Clock,
  Home,
  ShoppingCart,
  User,
  Plus,
} from 'lucide-react-native';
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
  { id: 'Reading', label: 'Reading', icon: BookOpen, screen: 'ReaderLibrary' },
  { id: 'Shorts', label: 'Shorts', icon: Clock },
  { id: 'Home', label: 'Home', icon: Home, screen: 'HomepageReader' },
  { id: 'Cart', label: 'Cart', icon: ShoppingCart, screen: 'CartPage' },
  { id: 'Profile', label: 'Profile', icon: User, screen: 'ProfilePageForReader' },
];

const AUTHOR_TABS: NavItem[] = [
  { id: 'Home', label: 'Home', icon: Home, screen: 'HomepageAuthor' },
  { id: 'Upload', label: 'Create', icon: Plus, screen: 'UploadBook', isFab: true },
  { id: 'Profile', label: 'Profile', icon: User, screen: 'ProfilePageForAuthor' },
];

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

  return (
    <TouchableOpacity
      style={styles.navItem}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View style={styles.iconWrapper}>
        <IconComponent
          size={moderateScale(22)}
          color={active ? colors.primary : colors.text.tertiary}
          strokeWidth={active ? 2.5 : 1.8}
          fill={active && item.id === 'Home' ? colors.primary : 'none'}
        />
      </View>
      <Text
        style={[
          styles.navLabel,
          { color: active ? colors.primary : colors.text.tertiary },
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
  onNavigate?: (screen: string) => void;
  onUploadPress?: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  mode = 'reader',
  onTabPress,
  onNavigate,
  onUploadPress,
}) => {
  const tabs = mode === 'author' ? AUTHOR_TABS : READER_TABS;

  const handlePress = (item: NavItem) => {
    // In author mode, intercept the Upload tab to show upload options modal
    if (mode === 'author' && item.id === 'Upload' && onUploadPress) {
      onUploadPress();
      return;
    }
    onTabPress?.(item.id);
    if (item.screen && onNavigate) {
      onNavigate(item.screen);
    }
  };

  return (
    <View style={styles.container}>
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
    paddingBottom: Platform.OS === 'ios' ? spacing.xs : spacing.sm,
    paddingHorizontal: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
    backgroundColor: colors.background.secondary,
    height: moderateScale(68),
    // Subtle top shadow
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: spacing.xs,
    position: 'relative',
  },
  iconWrapper: {
    width: moderateScale(32),
    height: moderateScale(32),
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: moderateScale(10),
    fontWeight: '700',
    marginTop: 2,
    letterSpacing: 0.3,
  },
  activeIndicator: {
    position: 'absolute',
    top: -spacing.sm + 1,
    width: moderateScale(20),
    height: 3,
    borderRadius: 2,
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
