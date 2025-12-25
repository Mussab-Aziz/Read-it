import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';
import { useStripe } from '@stripe/stripe-react-native';
 
interface AddPaymentMethodProps {
  navigation?: any;
  onBack?: () => void;
  onAddCard?: (cardDetails: any) => void;
}

const AddNewCard: React.FC<AddPaymentMethodProps> = ({ navigation, onBack, onAddCard }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [expiryMonth, setExpiryMonth] = useState('');
  const [expiryYear, setExpiryYear] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardType, setCardType] = useState('');
  const [saving, setSaving] = useState(false);
  const { createToken } = useStripe();

  const detectCardType = (number: string) => {
    const cleaned = number.replace(/\s/g, '');
    if (cleaned.startsWith('4')) {
      setCardType('Visa');
    } else if (cleaned.startsWith('5')) {
      setCardType('Mastercard');
    } else if (cleaned.startsWith('3')) {
      setCardType('American Express');
    } else if (cleaned.length >= 13) {
      setCardType('Card');
    } else {
      setCardType('');
    }
  };

  const handleCardNumberChange = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    setCardNumber(formatted);
    detectCardType(cleaned);
  };

  const handleExpiryChange = (text: string, field: 'month' | 'year') => {
    const cleaned = text.replace(/\D/g, '');
    if (field === 'month') {
      if (cleaned.length <= 2) {
        const month = parseInt(cleaned);
        if (month >= 1 && month <= 12) {
          setExpiryMonth(cleaned);
        } else if (cleaned.length === 1) {
          setExpiryMonth(cleaned);
        }
      }
    } else {
      if (cleaned.length <= 4) {
        setExpiryYear(cleaned);
      }
    }
  };

  const handleAddPaymentMethod = async () => {
    const cleanedCardNumber = cardNumber.replace(/\s/g, '');
    
    if (!cleanedCardNumber || cleanedCardNumber.length < 13) {
      Alert.alert('Error', 'Please enter a valid card number');
      return;
    }
    
    if (!cardholderName.trim()) {
      Alert.alert('Error', 'Please enter cardholder name');
      return;
    }
    
    if (!cvv || cvv.length < 3) {
      Alert.alert('Error', 'Please enter a valid CVV (3-4 digits)');
      return;
    }
    
    if (!expiryMonth || !expiryYear) {
      Alert.alert('Error', 'Please enter expiry date (MM and YYYY)');
      return;
    }

    const month = parseInt(expiryMonth);
    const year = parseInt(expiryYear);

    if (month < 1 || month > 12) {
      Alert.alert('Error', 'Invalid expiry month (1-12)');
      return;
    }

    if (year < new Date().getFullYear()) {
      Alert.alert('Error', 'Card has expired');
      return;
    }

    setSaving(true);
    try {
      const authToken = await AsyncStorage.getItem('token');
      if (!authToken) {
        Alert.alert('Error', 'Please login to add payment method');
        setSaving(false);
        return;
      }

      // Send card details directly to backend for Stripe tokenization
      const response = await fetch(API_ENDPOINTS.PAYMENTS.SAVE_PAYMENT_METHOD, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          card_number: cleanedCardNumber,
          card_holder_name: cardholderName.trim(),
          expiry_month: month,
          expiry_year: year,
          cvv: cvv,
          card_type: cardType || 'Card',
          is_default: false,
        }),
      });

      const data = await response.json();

      if (data.status === 'success') {
        Alert.alert('Success', 'Card verified and saved successfully!', [
          {
            text: 'OK',
            onPress: () => {
              if (onAddCard) {
                onAddCard(data.data);
              }
              if (onBack) {
                onBack();
              } else if (navigation) {
                navigation.goBack();
              }
            },
          },
        ]);
      } else {
        Alert.alert('Error', data.message || 'Failed to add payment method');
      }
    } catch (error: any) {
      console.error('Error adding payment method:', error);
      Alert.alert('Error', error.message || 'Failed to add payment method. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidView}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => {
              if (onBack) onBack();
              else if (navigation) navigation.goBack();
            }} 
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#EAF4F4" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Payment Method</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.titleSection}>
            <Text style={styles.mainTitle}>Add payment method</Text>
            <Text style={styles.subtitle}>
              Enter your card details to add a payment method.
            </Text>
          </View>

          <View style={styles.formContainer}>
            <TextInput
              style={styles.input}
              placeholder="Card number"
              placeholderTextColor="#999"
              value={cardNumber}
              onChangeText={handleCardNumberChange}
              keyboardType="numeric"
              maxLength={19}
            />
            {cardType !== '' && (
              <Text style={styles.cardTypeText}>Detected: {cardType}</Text>
            )}

            <TextInput
              style={styles.input}
              placeholder="Cardholder name"
              placeholderTextColor="#999"
              value={cardholderName}
              onChangeText={setCardholderName}
              autoCapitalize="words"
            />

            <View style={styles.rowInputs}>
              <TextInput
                style={[styles.input, styles.thirdInput]}
                placeholder="CVV"
                placeholderTextColor="#999"
                value={cvv}
                onChangeText={(text) => setCvv(text.replace(/\D/g, '').slice(0, 4))}
                keyboardType="numeric"
                maxLength={4}
                secureTextEntry
              />

              <TextInput
                style={[styles.input, styles.thirdInput]}
                placeholder="MM"
                placeholderTextColor="#999"
                value={expiryMonth}
                onChangeText={(text) => handleExpiryChange(text, 'month')}
                keyboardType="numeric"
                maxLength={2}
              />

              <TextInput
                style={[styles.input, styles.thirdInput]}
                placeholder="YYYY"
                placeholderTextColor="#999"
                value={expiryYear}
                onChangeText={(text) => handleExpiryChange(text, 'year')}
                keyboardType="numeric"
                maxLength={4}
              />
            </View>

            <View style={styles.infoBox}>
              <Ionicons name="shield-checkmark" size={20} color="#F3BD55" />
              <Text style={styles.infoText}>
                Your card will be verified with your bank before saving
              </Text>
            </View>

            <View style={styles.infoBox}>
              <Ionicons name="lock-closed" size={20} color="#F3BD55" />
              <Text style={styles.infoText}>
                Your card details are securely encrypted
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.addButton, saving && styles.addButtonDisabled]}
            onPress={handleAddPaymentMethod}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#3A3A3A" />
            ) : (
              <Text style={styles.addButtonText}>Verify & Add Card</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  keyboardAvoidView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  titleSection: {
    marginBottom: 32,
    gap: 16,
  },
  mainTitle: {
    color: '#F3BD55',
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 26.5,
  },
  subtitle: {
    color: '#EAF4F4',
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 22,
  },
  formContainer: {
    gap: 16,
    marginBottom: 32,
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#272828',
    color: '#EAF4F4',
    fontSize: 14,
    fontWeight: '400',
  },
  cardTypeText: {
    color: '#F3BD55',
    fontSize: 14,
    fontWeight: '500',
    marginTop: -12,
    marginBottom: 8,
    marginLeft: 4,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  thirdInput: {
    flex: 1,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: 'rgba(243, 189, 85, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.3)',
    marginVertical: 8,
  },
  infoText: {
    flex: 1,
    color: '#EAF4F4',
    fontSize: 13,
    lineHeight: 18,
  },
  halfInput: {
    flex: 1,
  },
  addButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 4,
    backgroundColor: '#F3BD55',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default AddNewCard;
