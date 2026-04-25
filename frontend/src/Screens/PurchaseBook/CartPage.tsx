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
import { ShoppingCart } from 'lucide-react-native';
import Header from '../../components/Header';
import BottomNav, { type TabId } from '../../components/BottomNav';
import ReadingOptionsModal from '../../components/ReadingOptionsModal';
import Icon from '../../components/Icon';
import { colors } from '../../theme';
import { getCartItems, removeFromCart, clearCart, type CartItem as ApiCartItem } from '../../features/cart/api/cartApi';
import { getBookCoverUrl, addFreeBookToLibrary } from '../../services/bookService';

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
  const [showReadingOptions, setShowReadingOptions] = useState(false);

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

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty');
      return;
    }

    try {
      // Add all cart items to library
      for (const item of cartItems) {
        await addFreeBookToLibrary(item.book_id);
      }
      
      // Clear the cart
      await clearCart();
      setCartItems([]);
      
      // Navigate to order completion
      if (navigation) {
        navigation.navigate('OrderCompletionPage');
      }
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Error', 'Failed to place order. Please try again.');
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
        <BottomNav
          activeTab={activeTab}
          mode="reader"
          onTabPress={setActiveTab}
          onNavigate={(screen, animation) => navigation?.navigate(screen as never, { animation } as never)}
          onReadingPress={() => setShowReadingOptions(true)}
        />

        <ReadingOptionsModal
          visible={showReadingOptions}
          onClose={() => setShowReadingOptions(false)}
          onSelectOption={(screen) => navigation?.navigate(screen)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title="My Cart" onClose={onClose} />

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {cartItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ShoppingCart size={80} color="#666" />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyMessage}>
              Browse books and add them to your cart to purchase
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => navigation?.navigate('ExplorePage')}
            >
              <Text style={styles.browseButtonText}>Browse Books</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.book_id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
          />
        )}
      </ScrollView>

      {cartItems.length > 0 && (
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
      )}

      <BottomNav
        activeTab={activeTab}
        mode="reader"
        onTabPress={setActiveTab}
        onNavigate={(screen, animation) => navigation?.navigate(screen as never, { animation } as never)}
        onReadingPress={() => setShowReadingOptions(true)}
      />

      <ReadingOptionsModal
        visible={showReadingOptions}
        onClose={() => setShowReadingOptions(false)}
        onSelectOption={(screen) => navigation?.navigate(screen)}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 24,
    marginBottom: 12,
  },
  emptyMessage: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  browseButton: {
    backgroundColor: '#F3BD55',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  browseButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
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