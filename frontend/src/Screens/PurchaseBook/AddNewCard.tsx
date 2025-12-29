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
import { ArrowLeft, ShieldCheck, Lock } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../../config/api';
import { useStripe, CardField } from '@stripe/stripe-react-native';
 
interface AddPaymentMethodProps {
  navigation?: any;
  onBack?: () => void;
  onAddCard?: (cardDetails: any) => void;
}

const AddNewCard: React.FC<AddPaymentMethodProps> = ({ navigation, onBack, onAddCard }) => {
  const [cardholderName, setCardholderName] = useState('');
  const [saving, setSaving] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  const { createPaymentMethod } = useStripe();

  const handleAddPaymentMethod = async () => {
    if (!cardComplete) {
      Alert.alert('Error', 'Please complete your card details');
      return;
    }
    
    if (!cardholderName.trim()) {
      Alert.alert('Error', 'Please enter cardholder name');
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

      // Create payment method using Stripe SDK
      const { paymentMethod, error } = await createPaymentMethod({
        paymentMethodType: 'Card',
        paymentMethodData: {
          billingDetails: {
            name: cardholderName.trim(),
          },
        },
      });

      if (error) {
        Alert.alert('Error', error.message || 'Card validation failed');
        setSaving(false);
        return;
      }

      if (!paymentMethod) {
        Alert.alert('Error', 'Failed to process card details');
        setSaving(false);
        return;
      }

      // Send Stripe payment method ID to backend
      const response = await fetch(API_ENDPOINTS.PAYMENTS.SAVE_PAYMENT_METHOD, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          stripe_payment_method_id: paymentMethod.id,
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
            <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Payment Method</Text>
          <View style={{ width: 28 }} />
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
                placeholders={{
                  number: '4242 4242 4242 4242',
                }}
                cardStyle={{
                  backgroundColor: '#2A2A2A',
                  textColor: '#EAF4F4',
                }}
                style={styles.cardField}
                onCardChange={(cardDetails) => {
                  setCardComplete(cardDetails.complete);
                }}
              />
            </View>

            <View style={styles.infoBox}>
              <ShieldCheck size={20} color="#F3BD55" />
              <Text style={styles.infoText}>
                Your card will be verified with your bank before saving
              </Text>
            </View>

            <View style={styles.infoBox}>
              <Lock size={20} color="#F3BD55" />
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
  cardFieldContainer: {
    marginBottom: 16,
  },
  cardField: {
    width: '100%',
    height: 50,
    marginVertical: 8,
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
