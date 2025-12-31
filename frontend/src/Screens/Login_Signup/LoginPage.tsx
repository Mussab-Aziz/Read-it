import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import authService from '../../services/authService';
import { API_ENDPOINTS } from '../../config/api';

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#D9D9D9',
  inputBorder: '#CCCCCC',
  inputText: '#CACACA',
  black: '#000000',
};

import { NavigationProp } from '@react-navigation/native';

type RootStackParamList = {
  SignupOptions: undefined;
  GenrePreferences: undefined;
  HomepageReader: undefined;
  HomepageAuthor: undefined;
  ForgotPassword: undefined;
};

type LoginPageProps = {
  navigation: NavigationProp<RootStackParamList>;
};

export default function LoginPage({ navigation }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Error states
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    let isValid = true;

    // Reset errors
    setEmailError('');
    setPasswordError('');

    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    // Validate password
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      console.log('🔐 Attempting login...', { email });
      const response = await authService.login({ email, password });
      
      if (response.status === 'success') {
        console.log('✅ Login successful!', response.data.user);
        
        // Navigate based on user role
        if (response.data.user.role === 'author') {
          navigation.navigate('HomepageAuthor');
        } else {
          navigation.navigate('HomepageReader');
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Check if account is deactivated
      if (error.message && error.message.includes('deactivated')) {
        Alert.alert(
          'Account Deactivated',
          'Your account has been deactivated. Would you like to reactivate it?',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Reactivate', 
              onPress: () => handleReactivate()
            }
          ]
        );
      } else {
        const message = error?.message || 'Invalid email or password';
        
        // Show error on password field (common for login errors)
        if (message.toLowerCase().includes('password') || message.toLowerCase().includes('credentials') || message.toLowerCase().includes('invalid')) {
          setPasswordError(message);
        } else if (message.toLowerCase().includes('email') || message.toLowerCase().includes('not found')) {
          setEmailError(message);
        } else {
          // Generic error
          Alert.alert('Login Failed', message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReactivate = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password first');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.REACTIVATE_ACCOUNT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          'Success',
          'Your account has been reactivated! Please login again.',
          [{ text: 'OK', onPress: () => handleLogin() }]
        );
      } else {
        Alert.alert('Error', data.message || 'Failed to reactivate account');
      }
    } catch (error) {
      console.error('Reactivation error:', error);
      Alert.alert('Error', 'Failed to reactivate account');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleSocialLogin = (provider: string) => {
    Alert.alert(
      'Social Login',
      `${provider} login feature coming soon!`,
      [{ text: 'OK' }]
    );
  };

  const handleCreateAccount = () => {
    navigation.navigate('SignupOptions');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Log In</Text>
          <Text style={styles.subtitle}>
            Enter your credential to Login
          </Text>

          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={[styles.inputWrapper, emailError && styles.inputError]}>
              <View style={styles.inputIcon}>
                <Mail size={20} color={colors.inputText} strokeWidth={2} />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor={colors.inputText}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setEmailError('');
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputWrapper, passwordError && styles.inputError]}>
              <View style={styles.inputIcon}>
                <Lock size={20} color={colors.inputText} strokeWidth={2} />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={colors.inputText}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setPasswordError('');
                }}
                secureTextEntry={!showPassword}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                {showPassword ? (
                  <Eye size={20} color={colors.inputText} strokeWidth={2} />
                ) : (
                  <EyeOff size={20} color={colors.inputText} strokeWidth={2} />
                )}
              </TouchableOpacity>
            </View>
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
          </View>

          {/* Forgot Password */}
          <TouchableOpacity
            onPress={handleForgotPassword}
            style={styles.forgotPasswordContainer}
            activeOpacity={0.7}
            disabled={loading}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <Text style={styles.loginButtonText}>Log In</Text>
            )}
          </TouchableOpacity>

          {/* Social Login */}
          <Text style={styles.socialText}>Log In with</Text>
          <View style={styles.socialButtons}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialLogin('Facebook')}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Ionicons name="logo-facebook" size={24} color={colors.black} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialLogin('Google')}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Ionicons name="logo-google" size={24} color={colors.black} />
            </TouchableOpacity>
          </View>

          {/* Create Account */}
          <View style={styles.createAccountContainer}>
            <Text style={styles.createAccountText}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity
              onPress={handleCreateAccount}
              activeOpacity={0.7}
            >
              <Text style={styles.createAccountLink}>Create acoount</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 38,
    paddingTop: 80,
    paddingBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '400',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 70,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 22,
    height: 44,
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.white,
    padding: 0,
  },
  eyeIcon: {
    padding: 4,
  },
  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginTop: 4,
    marginLeft: 4,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  loginButton: {
    backgroundColor: colors.primary,
    borderRadius: 36,
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.black,
  },
  socialText: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 16,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 30,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createAccountContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createAccountText: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.white,
  },
  createAccountLink: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.primary,
  },
});