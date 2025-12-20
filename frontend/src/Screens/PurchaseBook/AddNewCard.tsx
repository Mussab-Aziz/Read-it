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
import { CardField, useStripe } from '@stripe/stripe-react-native';
 
interface AddPaymentMethodProps {
  navigation?: any;
  onBack?: () => void;
  onAddCard?: (cardDetails: any) => void;
}

const AddNewCard: React.FC<AddPaymentMethodProps> = ({ navigation, onBack, onAddCard }) => {
  const [cardholderName, setCardholderName] = useState('');
  const [cardDetails, setCardDetails] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const { createToken } = useStripe();

  const [cardholderName, setCardholderName] = useState('');
  const [cardDetails, setCardDetails] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const { createToken } = useStripe();

  const handleAddPaymentMethod = async () => {
    if (!cardDetails?.complete) {
      Alert.alert('Error', 'Please enter complete card details');
      return;
    }
    
    if (!cardholderName.trim()) {
      Alert.alert('Error', 'Please enter cardholder name');
      return;
    }

    setSaving(true);
    try {
      // Create Stripe token
      const { token, error } = await createToken({
        type: 'Card',
        name: cardholderName.trim(),
      });

      if (error) {
        Alert.alert('Card Error', error.message || 'Invalid card details');
        setSaving(false);
        return;
      }

      if (!token) {
        Alert.alert('Error', 'Failed to process card');
        setSaving(false);
        return;
      }

      // Send token to backend
      const authToken = await AsyncStorage.getItem('token');
      if (!authToken) {
        Alert.alert('Error', 'Please login to add payment method');
        setSaving(false);
        return;
      }

      const response = await fetch(API_ENDPOINTS.PAYMENTS.SAVE_PAYMENT_METHOD, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          stripe_token: token.id,
          card_holder_name: cardholderName.trim(),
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
              placeholder="Cardholder name"
              placeholderTextColor="#999"
              value={cardholderName}
              onChangeText={setCardholderName}
              autoCapitalize="words"
            />

            <View style={styles.cardFieldContainer}>
              <CardField
                postalCodeEnabled={false}
                placeholder={{
                  number: '4242 4242 4242 4242',
                }}
                cardStyle={{
                  backgroundColor: '#272828',
                  textColor: '#EAF4F4',
                  placeholderColor: '#999',
                  borderRadius: 8,
                }}
                style={styles.cardField}
                onCardChange={(details) => {
                  setCardDetails(details);
                }}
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

            <Text style={styles.testCardsTitle}>Test Cards:</Text>
            <Text style={styles.testCard}>• Visa: 4242 4242 4242 4242</Text>
            <Text style={styles.testCard}>• Mastercard: 5555 5555 5555 4444</Text>
            <Text style={styles.testCard}>• Amex: 3782 822463 10005</Text>
            <Text style={styles.testCardNote}>Use any future expiry date and any 3-digit CVV</Text>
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
  cardFieldContainer: {
    height: 50,
    marginVertical: 8,
  },
  cardField: {
    width: '100%',
    height: 50,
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
  testCardsTitle: {
    color: '#F3BD55',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  testCard: {
    color: '#C4CCCC',
    fontSize: 12,
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  testCardNote: {
    color: '#999',
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  thirdInput: {
    flex: 1,
  },
  cardTypeText: {
    color: '#F3BD55',
    fontSize: 14,
    fontWeight: '500',
    marginTop: -12,
    marginBottom: 8,
    marginLeft: 4,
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
