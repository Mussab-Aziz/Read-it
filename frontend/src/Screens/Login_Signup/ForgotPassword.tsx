import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { Mail } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Please enter your email address');
      return;
    }

    setIsLoading(true);
    // TODO: Implement API call to handle password reset
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert('Password reset link sent to ' + email);
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            {/* Title */}
            <Text style={styles.title}>Forgot Password</Text>

            {/* Description */}
            <Text style={styles.description}>
              Enter your email address to get a password reset link
            </Text>

            {/* Email Label */}
            <Text style={styles.label}>Email</Text>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Mail size={20} color="#CACACA" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="#CACACA"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
              />
            </View>

            {/* Button */}
            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleForgotPassword}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? 'Sending...' : 'Forgot Password'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 430,
    alignSelf: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#F3BD55',
    marginBottom: 32,
    textAlign: 'center',
  },
  description: {
    fontSize: 20,
    fontWeight: '400',
    color: '#D9D9D9',
    marginBottom: 40,
    textAlign: 'center',
    lineHeight: 28,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D9D9D9',
    alignSelf: 'flex-start',
    marginBottom: 12,
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 36,
    paddingHorizontal: 16,
    marginBottom: 32,
    backgroundColor: '#3A3A3A',
    width: '100%',
    minHeight: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#CACACA',
    fontFamily: 'Inter',
    padding: 0,
  },
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 36,
    backgroundColor: '#F3BD55',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
  },
});