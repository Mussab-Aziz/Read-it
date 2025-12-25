import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';

interface PaymentMethod {
  payment_method_id: number;
  card_type: string;
  last_four_digits: string;
  card_holder_name: string;
  expiry_month: number;
  expiry_year: number;
  is_default: boolean;
}

interface PaymentMethodProps {
  navigation?: any;
  onBack?: () => void;
  onContinue?: () => void;
}

const PaymentMethodPage: React.FC<PaymentMethodProps> = ({ navigation, onBack, onContinue }) => {
  const [cards, setCards] = useState<PaymentMethod[]>([]);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login to view payment methods');
        return;
      }

      const response = await fetch(API_ENDPOINTS.PAYMENTS.GET_PAYMENT_METHODS, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.status === 'success') {
        setCards(data.data);
        // Set default card as selected
        const defaultCard = data.data.find((c: PaymentMethod) => c.is_default);
        if (defaultCard) {
          setSelectedCard(defaultCard.payment_method_id);
        } else if (data.data.length > 0) {
          setSelectedCard(data.data[0].payment_method_id);
        }
      } else {
        Alert.alert('Error', data.message || 'Failed to load payment methods');
      }
    } catch (error) {
      console.error('Error loading payment methods:', error);
      Alert.alert('Error', 'Failed to load payment methods. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDeleteCard = async (cardId: number) => {
    Alert.alert(
      'Delete Card',
      'Are you sure you want to delete this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              const response = await fetch(API_ENDPOINTS.PAYMENTS.DELETE_METHOD(cardId), {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              });

              const data = await response.json();

              if (data.status === 'success') {
                Alert.alert('Success', 'Payment method deleted successfully');
                loadPaymentMethods();
              } else {
                Alert.alert('Error', data.message || 'Failed to delete payment method');
              }
            } catch (error) {
              console.error('Error deleting card:', error);
              Alert.alert('Error', 'Failed to delete payment method');
            }
          },
        },
      ]
    );
  };

  const handleSelectCard = async (cardId: number) => {
    setSelectedCard(cardId);
    
    // Set as default
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(API_ENDPOINTS.PAYMENTS.SET_DEFAULT_METHOD(cardId), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.status === 'success') {
        loadPaymentMethods(); // Refresh to show updated default
      }
    } catch (error) {
      console.error('Error setting default card:', error);
    }
  };

  const handleAddCard = () => {
    navigation?.navigate('AddNewCard');
  };

  const renderCardIcon = (type: string) => {
    const cardType = type.toLowerCase();
    if (cardType.includes('visa')) {
      return (
        <View style={styles.cardIconContainer}>
          <Text style={styles.cardIconText}>VISA</Text>
        </View>
      );
    }
    return (
      <View style={styles.mastercardIcon}>
        <View style={[styles.circle, styles.circleOrange]} />
        <View style={[styles.circle, styles.circleYellow]} />
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F3BD55" />
          <Text style={styles.loadingText}>Loading payment methods...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => {
            if (onBack) onBack();
            else if (navigation) navigation.goBack();
          }} 
          style={styles.backButton}
        >
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <Text style={styles.sectionTitle}>Payment</Text>
          <TouchableOpacity style={styles.addCardButton} onPress={handleAddCard}>
            <Text style={styles.addCardText}>Add a card</Text>
            <Ionicons name="add-circle" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {cards.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="card-outline" size={80} color="#666" />
            <Text style={styles.emptyTitle}>No Payment Methods</Text>
            <Text style={styles.emptyText}>Add a card to make purchases</Text>
            <TouchableOpacity style={styles.addCardEmptyButton} onPress={handleAddCard}>
              <Text style={styles.addCardEmptyText}>Add Your First Card</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.cardsContainer}>
            {cards.map((card) => (
              <TouchableOpacity
                key={card.payment_method_id}
                style={[
                  styles.cardItem,
                  selectedCard === card.payment_method_id && styles.cardItemSelected,
                ]}
                onPress={() => handleSelectCard(card.payment_method_id)}
              >
                {renderCardIcon(card.card_type)}

                <View style={styles.cardInfo}>
                  <View style={styles.cardDetails}>
                    <View>
                      <Text style={styles.cardNumber}>**** {card.last_four_digits}</Text>
                      <Text style={styles.cardExpiry}>
                        {String(card.expiry_month).padStart(2, '0')}/{card.expiry_year}
                      </Text>
                      <Text style={styles.cardHolder}>{card.card_holder_name}</Text>
                    </View>
                    {card.is_default && (
                      <View style={styles.defaultBadge}>
                        <Text style={styles.defaultText}>Default</Text>
                        <Ionicons 
                          name="checkmark-circle" 
                          size={24} 
                          color={selectedCard === card.payment_method_id ? '#3A3A3A' : '#EAF4F4'} 
                        />
                      </View>
                    )}
                  </View>

                  <View style={styles.cardActions}>
                    {selectedCard !== card.payment_method_id && (
                      <Ionicons
                        name="ellipse-outline"
                        size={24}
                        color="#EAF4F4"
                      />
                    )}
                    <TouchableOpacity
                      onPress={() => handleDeleteCard(card.payment_method_id)}
                      style={styles.deleteButton}
                    >
                      <Ionicons
                        name="trash"
                        size={24}
                        color={selectedCard === card.payment_method_id ? '#3A3A3A' : '#EAF4F4'}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {onContinue && cards.length > 0 && (
        <TouchableOpacity
          style={styles.continueButton}
          onPress={onContinue}
        >
          <Text style={styles.continueButtonText}>Continue</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#EAF4F4',
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(234, 244, 244, 0.1)',
  },
  backButton: {
    marginRight: 8,
  },
  headerTitle: {
    color: '#EAF4F4',
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#EAF4F4',
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
  },
  addCardEmptyButton: {
    backgroundColor: '#F3BD55',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  addCardEmptyText: {
    color: '#3A3A3A',
    fontSize: 16,
    fontWeight: '600',
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  cardHolder: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  sectionTitle: {
    color: '#EAF4F4',
    fontSize: 24,
    fontWeight: '500',
  },
  addCardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    gap: 4,
  },
  addCardText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '500',
  },
  cardsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#272828',
    gap: 16,
  },
  cardItemSelected: {
    backgroundColor: '#F3BD55',
  },
  cardIconContainer: {
    width: 24,
    height: 24,
    backgroundColor: '#3A3A3A',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIconText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  mastercardIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  circle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
  },
  circleOrange: {
    backgroundColor: '#FF6B35',
    left: 0,
  },
  circleYellow: {
    backgroundColor: '#F3BD55',
    right: 0,
  },
  cardInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardDetails: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardNumber: {
    color: '#EAF4F4',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardExpiry: {
    color: '#EAF4F4',
    fontSize: 12,
    fontWeight: '400',
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  defaultText: {
    color: '#3A3A3A',
    fontSize: 14,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    padding: 4,
  },
  continueButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#000',
    fontSize: 25,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default PaymentMethodPage;
