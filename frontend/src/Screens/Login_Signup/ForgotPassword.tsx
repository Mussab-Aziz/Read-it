import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Mail } from 'lucide-react-native';
<<<<<<< Updated upstream:frontend/Screens/Profile Module/ForgotPassword.tsx
=======
import { SafeAreaView } from 'react-native-safe-area-context';
import authService from '../../services/authService';
>>>>>>> Stashed changes:frontend/src/Screens/Login_Signup/ForgotPassword.tsx

export default function ForgotPasswordScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      // First test backend connectivity
      console.log('Testing backend connectivity...');
      const healthResponse = await fetch('http://10.0.2.2:3000/health', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!healthResponse.ok) {
        throw new Error('Cannot connect to server. Please check if backend is running.');
      }
      
      console.log('Backend is reachable, sending forgot password request for:', email);
      const response = await authService.forgotPassword(email);
      
      console.log('Forgot password response:', response);
      
      if (response.status === 'success') {
        Alert.alert(
          'Success',
          response.data.message || 'Password reset link has been sent to your email.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to send reset link');
      }
    } catch (error: any) {
      console.error('Forgot password error:', error);
      const errorMessage = error.message || 'Network error. Please check your connection and try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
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
                {isLoading ? 'Sending...' : 'Send Reset Code'}
              </Text>
            </TouchableOpacity>

            {/* Already have code link */}
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => navigation.navigate('ResetPasswordPage' as never)}
            >
              <Text style={styles.linkText}>
                Already have a reset code? Enter it here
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
  linkButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    color: '#F3BD55',
    textDecorationLine: 'underline',
  },
});