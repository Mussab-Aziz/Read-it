import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Header from '../../components/Header';
import BottomNav, { type TabId } from '../../components/BottomNav';
import Icon from '../../components/Icon';
import { colors } from '../../theme';
import { getCartItems, removeFromCart, type CartItem as ApiCartItem } from '../../features/cart/api/cartApi';
import { getBookCoverUrl } from '../../services/bookService';

// ============================================
// TYPES
// ============================================

interface CartItem {
  book_id: string;
  title: string;
  author_name: string;
  selling_price: number | string; // Can be number or string from DB
  cover_image_url?: string;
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
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('Cart');

  useFocusEffect(
    React.useCallback(() => {
      loadCartItems();
    }, [])
  );

  const loadCartItems = async () => {
    try {
      console.log('Loading cart items...');
      setLoading(true);
      const items = await getCartItems();
      console.log('Cart items loaded:', items.length, items);
      setCartItems(items);
    } catch (error) {
      console.error('Error loading cart:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      Alert.alert('Error', `Failed to load cart items: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = React.useMemo(() => {
    const sum = cartItems.reduce((acc, item) => acc + (Number(item.selling_price) || 0), 0);
    return sum;
  }, [cartItems]);

  const removeItem = async (bookId: string) => {
    try {
      await removeFromCart(bookId);
      setCartItems(cartItems.filter((item) => item.book_id !== bookId));
    } catch (error) {
      console.error('Error removing item:', error);
      Alert.alert('Error', 'Failed to remove item from cart');
    }
  };

  const handlePlaceOrder = () => {
    if (onPlaceOrder) {
      onPlaceOrder(cartItems);
    }
  };

  const renderCartItem = ({ item }: { item: CartItem }) => {
    const price = Number(item.selling_price) || 0;
    
    return (
      <View style={styles.cartItem}>
        <Image
          source={{ uri: getBookCoverUrl(item.cover_image_url) }}
          style={styles.bookImage}
          resizeMode="cover"
        />
        <View style={styles.itemContent}>
          <Text style={styles.bookTitle}>{item.title}</Text>
          <Text style={styles.author}>{item.author_name}</Text>
          <Text style={styles.price}>${price.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => removeItem(item.book_id)}
        >
          <Icon name="X" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title="My Cart" onClose={onClose} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading cart...</Text>
        </View>
        <BottomNav activeTab={activeTab} onTabPress={setActiveTab} />
      </SafeAreaView>
    );
  }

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
          <Text style={styles.totalAmount}>${Number(totalAmount).toFixed(2)}</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#E5E5E5',
    fontSize: 16,
    marginTop: 16,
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