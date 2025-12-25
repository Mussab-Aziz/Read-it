/**
 * Login Screen
 * Refactored to use centralized theme, components, and feature APIs.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Theme
import { colors, spacing, borderRadius, textStyles } from '@/theme';

// Utils
import { moderateScale, isValidEmail, isEmpty, wp } from '@/utils';

// Components
import { Button, Input, Mail, Lock } from '@/components';

// Features
import { login, reactivateAccount, type LoginData } from '@/features/auth';

// Navigation
import type { ScreenProps } from '@/navigation';

type LoginScreenProps = ScreenProps<'LoginPage'>;

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    // Validation
    if (isEmpty(email) || isEmpty(password)) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    if (!isValidEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      const credentials: LoginData = { email, password };
      const response = await login(credentials);

      if (response.status === 'success') {
        // Navigate based on user role
        if (response.data.user.role === 'author') {
          navigation.navigate('HomepageAuthor');
        } else {
          navigation.navigate('HomepageReader');
        }
      }
    } catch (error: any) {
      // Check if account is deactivated
      if (error.message?.includes('deactivated')) {
        Alert.alert(
          'Account Deactivated',
          'Your account has been deactivated. Would you like to reactivate it?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Reactivate', onPress: handleReactivate },
          ]
        );
      } else {
        Alert.alert('Login Failed', error.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReactivate = async () => {
    setLoading(true);
    try {
      await reactivateAccount(email, password);
      Alert.alert(
        'Success',
        'Your account has been reactivated! Please login again.',
        [{ text: 'OK', onPress: handleLogin }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to reactivate account');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleSocialLogin = (provider: string) => {
    Alert.alert('Social Login', `${provider} login feature coming soon!`);
  };

  const handleCreateAccount = () => {
    navigation.navigate('SignupOptions');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* Title */}
          <Text style={styles.title}>Log In</Text>
          <Text style={styles.subtitle}>Enter your credentials to Login</Text>

          {/* Email Input */}
          <Input
            label="Email"
            placeholder="Email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
            leftIcon={<Mail size={20} color={colors.text.placeholder} />}
          />

          {/* Password Input */}
          <Input
            label="Password"
            placeholder="Enter password"
            value={password}
            onChangeText={setPassword}
            isPassword
            editable={!loading}
            leftIcon={<Lock size={20} color={colors.text.placeholder} />}
          />

          {/* Forgot Password */}
          <Button
            title="Forgot Password?"
            variant="ghost"
            onPress={handleForgotPassword}
            disabled={loading}
            style={styles.forgotButton}
          />

          {/* Login Button */}
          <Button
            title="Log In"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            onPress={handleLogin}
            style={styles.loginButton}
          />

          {/* Social Login */}
          <Text style={styles.socialText}>Log In with</Text>
          <View style={styles.socialButtons}>
            <Button
              title=""
              variant="secondary"
              onPress={() => handleSocialLogin('Facebook')}
              disabled={loading}
              icon={<Text style={styles.socialIcon}>f</Text>}
              style={styles.socialButton}
            />
            <Button
              title=""
              variant="secondary"
              onPress={() => handleSocialLogin('Google')}
              disabled={loading}
              icon={<Text style={styles.socialIcon}>G</Text>}
              style={styles.socialButton}
            />
          </View>

          {/* Create Account */}
          <View style={styles.createAccountContainer}>
            <Text style={styles.createAccountText}>Don't have an account? </Text>
            <Button
              title="Create account"
              variant="ghost"
              onPress={handleCreateAccount}
              style={styles.createAccountLink}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: wp(10), // 10% of screen width
    paddingTop: moderateScale(80),
    paddingBottom: spacing['4xl'],
  },
  title: {
    ...textStyles.h1,
    color: colors.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  subtitle: {
    ...textStyles.h4,
    fontWeight: '400',
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing['4xl'],
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: spacing['2xl'],
  },
  loginButton: {
    marginBottom: spacing['3xl'],
  },
  socialText: {
    ...textStyles.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing['2xl'],
    marginBottom: spacing['3xl'],
  },
  socialButton: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: borderRadius.full,
  },
  socialIcon: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: colors.black,
  },
  createAccountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  createAccountText: {
    ...textStyles.body,
    color: colors.text.secondary,
  },
  createAccountLink: {
    paddingHorizontal: 0,
  },
});

export default LoginScreen;
