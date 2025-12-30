/**
 * Bottom Navigation Component
 * Reusable bottom tab navigation for Reader and Author modes.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  BookOpen,
  Clock,
  Home,
  ShoppingCart,
  User,
  Plus,
} from 'lucide-react-native';
import { colors, spacing, dimensions } from '../theme';
import { moderateScale } from '../utils';

export type ReaderTabId = 'Reading' | 'Shorts' | 'Home' | 'Cart' | 'Profile';
export type AuthorTabId = 'Home' | 'Upload' | 'Profile';
export type TabId = ReaderTabId | AuthorTabId;

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<any>;
  screen?: string;
}

const READER_TABS: NavItem[] = [
  { id: 'Reading', label: 'Reading', icon: BookOpen, screen: 'BookReaderScreen' },
  { id: 'Shorts', label: 'Shorts', icon: Clock },
  { id: 'Home', label: 'Home', icon: Home, screen: 'HomepageReader' },
  { id: 'Cart', label: 'Cart', icon: ShoppingCart, screen: 'CartPage' },
  { id: 'Profile', label: 'Profile', icon: User, screen: 'ProfilePageForReader' },
];

const AUTHOR_TABS: NavItem[] = [
  { id: 'Home', label: 'Home', icon: Home, screen: 'HomepageAuthor' },
  { id: 'Upload', label: 'Upload', icon: Plus, screen: 'UploadBook' },
  { id: 'Profile', label: 'Profile', icon: User, screen: 'ProfilePageForAuthor' },
];

interface NavButtonProps {
  item: NavItem;
  active: boolean;
  onPress: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ item, active, onPress }) => {
  const IconComponent = item.icon;

  return (
    <TouchableOpacity
      style={styles.navItem}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <IconComponent
        size={moderateScale(24)}
        color={active ? colors.primary : colors.text.tertiary}
        strokeWidth={active ? 2.5 : 2}
        fill={active && item.id === 'Home' ? colors.primary : 'none'}
      />
      <Text
        style={[
          styles.navLabel,
          { color: active ? colors.primary : colors.text.tertiary },
        ]}
      >
        {item.label}
      </Text>
    </TouchableOpacity>
  );
};

export interface BottomNavProps {
  activeTab: TabId;
  mode?: 'reader' | 'author';
  onTabPress?: (tab: TabId) => void;
  onNavigate?: (screen: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  mode = 'reader',
  onTabPress,
  onNavigate,
}) => {
  const tabs = mode === 'author' ? AUTHOR_TABS : READER_TABS;

  const handlePress = (item: NavItem) => {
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

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.primary,
    backgroundColor: colors.background.primary,
    height: dimensions.bottomNavHeight,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  navLabel: {
    fontSize: moderateScale(12),
    fontWeight: '800',
    marginTop: spacing.xs,
  },
});

export default BottomNav;
