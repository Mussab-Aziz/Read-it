import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../components/Header';
import BottomNav, { type TabId } from '../../components/BottomNav';
import Icon from '../../components/Icon';
import { colors } from '../../theme';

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
  navigation?: any;
  onClose?: () => void;
  onPlaceOrder?: (items: CartItem[]) => void;
  onNavigate?: (screen: string) => void;
}

const CartPage: React.FC<CartPageProps> = ({
  navigation,
  onClose,
  onPlaceOrder,
  onNavigate: _onNavigate,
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

  const [activeTab, setActiveTab] = useState<TabId>('Cart');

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
        <Icon name="X" size={20} color={colors.text.secondary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header title="My Cart" onClose={onClose} />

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

      <BottomNav
        activeTab={activeTab}
        mode="reader"
        onTabPress={setActiveTab}
        onNavigate={(screen) => navigation?.navigate(screen)}
      />
    </SafeAreaView>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  dividerGold: {
    height: 3,
    backgroundColor: colors.primary,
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
    backgroundColor: colors.background.primary,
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
    backgroundColor: colors.primary,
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
});

export default CartPage;