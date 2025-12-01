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
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
 
interface AddPaymentMethodProps {
  onBack: () => void;
  onAddCard: (cardDetails: any) => void;
}

const AddPaymentMethod: React.FC<AddPaymentMethodProps> = ({ onBack, onAddCard }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [cvv, setCvv] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const handleAddPaymentMethod = () => {
    if (cardNumber && cardholderName && cvv && expiryDate) {
      onAddCard({
        cardNumber,
        cardholderName,
        cvv,
        expiryDate,
      });
      setCardNumber('');
      setCardholderName('');
      setCvv('');
      setExpiryDate('');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color="#EAF4F4" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Payment</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.titleSection}>
            <Text style={styles.mainTitle}>Add payment method</Text>
            <Text style={styles.subtitle}>
              Unlimited insights from books, courses documentaries, and podcasts.
            </Text>
          </View>

          <View style={styles.formContainer}>
            <TextInput
              style={styles.input}
              placeholder="Card number"
              placeholderTextColor="#999"
              value={cardNumber}
              onChangeText={setCardNumber}
              keyboardType="numeric"
              maxLength={16}
            />

            <TextInput
              style={styles.input}
              placeholder="Cardholder name"
              placeholderTextColor="#999"
              value={cardholderName}
              onChangeText={setCardholderName}
            />

            <View style={styles.rowInputs}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="CVV"
                placeholderTextColor="#999"
                value={cvv}
                onChangeText={setCvv}
                keyboardType="numeric"
                maxLength={3}
                secureTextEntry
              />

              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="MM/YY"
                placeholderTextColor="#999"
                value={expiryDate}
                onChangeText={setExpiryDate}
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddPaymentMethod}
        >
          <Text style={styles.addButtonText}>Add Payment Method</Text>
        </TouchableOpacity>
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
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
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
  addButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default AddPaymentMethod;
