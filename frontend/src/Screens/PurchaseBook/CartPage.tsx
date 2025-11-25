import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';

// ============================================
// TYPES
// ============================================

interface CartItem {
  id: string;
  title: string;
  author: string;
  price: number;
  image: string;
}

// ============================================
// CART PAGE COMPONENT
// ============================================

interface CartPageProps {
  onClose?: () => void;
  onPlaceOrder?: (items: CartItem[]) => void;
  onNavigate?: (screen: string) => void;
}

const CartPage: React.FC<CartPageProps> = ({
  onClose,
  onPlaceOrder,
  onNavigate,
}) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: '1',
      title: 'Book Name',
      author: 'Author',
      price: 10,
      image: 'https://api.builder.io/api/v1/image/assets/TEMP/74d7ec156362e603b67b8fc4ff9f1a27e43e3863?width=171',
    },
    {
      id: '2',
      title: 'Book Name',
      author: 'Author',
      price: 20,
      image: 'https://api.builder.io/api/v1/image/assets/TEMP/74d7ec156362e603b67b8fc4ff9f1a27e43e3863?width=171',
    },
  ]);

  const [activeTab, setActiveTab] = useState('Cart');

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price, 0);

  const removeItem = (id: string) => {
    setCartItems(cartItems.filter((item) => item.id !== id));
  };

  const handlePlaceOrder = () => {
    if (onPlaceOrder) {
      onPlaceOrder(cartItems);
    }
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      <Image
        source={{ uri: item.image }}
        style={styles.bookImage}
        resizeMode="cover"
      />
      <View style={styles.itemContent}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <Text style={styles.author}>{item.author}</Text>
        <Text style={styles.price}>${item.price}</Text>
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeItem(item.id)}
      >
        <CloseIcon />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header onClose={onClose} />

      <View style={styles.dividerGold} />

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        <FlatList
          data={cartItems}
          renderItem={renderCartItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        />
      </ScrollView>

      <View style={styles.dividerGold} />

      <View style={styles.footer}>
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>${totalAmount.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={styles.placeOrderButton}
          onPress={handlePlaceOrder}
          activeOpacity={0.8}
        >
          <Text style={styles.placeOrderText}>Place Order</Text>
        </TouchableOpacity>
      </View>

      <BottomNavigation activeTab={activeTab} onTabPress={setActiveTab} onNavigate={onNavigate} />
    </SafeAreaView>
  );
};

// ============================================
// HEADER COMPONENT
// ============================================

interface HeaderProps {
  onClose?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onClose }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
        <Text style={styles.closeIcon}>×</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>My Cart</Text>
    </View>
  );
};

// ============================================
// BOTTOM NAVIGATION COMPONENT
// ============================================

interface BottomNavigationProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
  onNavigate?: (screen: string) => void;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabPress,
  onNavigate,
}) => {
  const tabs = [
    { id: 'Reading', label: 'Reading', icon: 'book' },
    { id: 'Shorts', label: 'Shorts', icon: 'clock' },
    { id: 'Home', label: 'Home', icon: 'home' },
    { id: 'Cart', label: 'Cart', icon: 'cart' },
    { id: 'Profile', label: 'Profile', icon: 'user' },
  ];

  const handlePress = (tabId: string) => {
    onTabPress(tabId);
    if (onNavigate) {
      onNavigate(tabId);
    }
  };

  return (
    <View style={styles.bottomNav}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={styles.navItem}
          onPress={() => handlePress(tab.id)}
        >
          <View style={styles.navIconContainer}>
            {tab.id === 'Reading' && <BookIcon />}
            {tab.id === 'Shorts' && <ClockIcon />}
            {tab.id === 'Home' && <HomeIcon />}
            {tab.id === 'Cart' && <CartIcon />}
            {tab.id === 'Profile' && <UserIcon />}
          </View>
          <Text
            style={[
              styles.navLabel,
              activeTab === tab.id && styles.navLabelActive,
            ]}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

// ============================================
// SVG ICON COMPONENTS
// ============================================

const CloseIcon = () => (
  <Text style={styles.closeIconSmall}>×</Text>
);

const BookIcon = () => (
  <Text style={styles.navIcon}>📖</Text>
);

const ClockIcon = () => (
  <Text style={styles.navIcon}>⏰</Text>
);

const HomeIcon = () => (
  <Text style={styles.navIcon}>🏠</Text>
);

const CartIcon = () => (
  <Text style={styles.navIcon}>🛒</Text>
);

const UserIcon = () => (
  <Text style={styles.navIcon}>👤</Text>
);

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#3A3A3A',
  },
  closeButton: {
    padding: 8,
    marginRight: 16,
  },
  closeIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
  closeIconSmall: {
    fontSize: 20,
    color: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  dividerGold: {
    height: 3,
    backgroundColor: '#F3BD55',
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingVertical: 16,
  },
  cartItem: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  bookImage: {
    width: 86,
    height: 120,
    borderRadius: 4,
    marginRight: 16,
  },
  itemContent: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  author: {
    fontSize: 13,
    fontWeight: '400',
    color: '#919191',
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
  itemSeparator: {
    height: 1,
    backgroundColor: 'transparent',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#3A3A3A',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  placeOrderButton: {
    backgroundColor: '#F3BD55',
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeOrderText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    borderTopWidth: 1,
    borderTopColor: '#555555',
    backgroundColor: '#3A3A3A',
    paddingVertical: 12,
    paddingBottom: 20,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 1,
  },
  navIconContainer: {
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  navIcon: {
    fontSize: 24,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#F3BD55',
    textAlign: 'center',
  },
  navLabelActive: {
    color: '#F3BD55',
  },
});

export default CartPage;