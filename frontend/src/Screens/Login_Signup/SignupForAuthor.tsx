import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import authService, { IncompleteProfileResponse } from '../../services/authService';
import TermsBottomSheet from '../../components/TermsBottomSheet';
import socialAuthHelper from '../../utils/socialAuthHelper';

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
  GenrePreferences: undefined;
  CompleteProfile: {
    tempUserId: string;
    missingFields: string[];
    userData: {
      name?: string;
      email?: string;
      profileImage?: string;
    };
    role: 'reader' | 'author';
  };
};

type SignupForAuthorProps = {
  navigation: NavigationProp<RootStackParamList>;
};

export default function SignupForAuthor({ navigation }: SignupForAuthorProps) {
  const [name, setName] = useState('');
  const [penName, setPenName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Error states
  const [nameError, setNameError] = useState('');
  const [penNameError, setPenNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    let isValid = true;

    // Reset errors
    setNameError('');
    setPenNameError('');
    setEmailError('');
    setPhoneError('');
    setPasswordError('');

    // Validate name
    if (!name.trim()) {
      setNameError('Name is required');
      isValid = false;
    } else if (name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      setNameError('Name must contain only letters');
      isValid = false;
    }

    // Validate pen name
    if (!penName.trim()) {
      setPenNameError('Pen name is required');
      isValid = false;
    } else if (penName.trim().length < 2) {
      setPenNameError('Pen name must be at least 2 characters');
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(penName.trim())) {
      setPenNameError('Pen name must contain only letters');
      isValid = false;
    }

    // Validate email
    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    // Validate phone
    if (!phone.trim()) {
      setPhoneError('Phone number is required');
      isValid = false;
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(phone)) {
      setPhoneError('Please enter a valid phone number');
      isValid = false;
    }

    // Validate password
    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    return isValid;
  };

  const handleSignUp = async () => {
    if (!agreeToTerms) {
      Alert.alert('Required', 'Please agree to Terms & Conditions');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await authService.signup({
        name,
        email,
        phone,
        password,
        pen_name: penName,
        role: 'author',
      });

      if (response.status === 'success') {
        navigation.navigate('GenrePreferences');
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Signup failed. Please try again.';
      
      // Check for specific error messages and show inline errors
      if (errorMessage.toLowerCase().includes('email already')) {
        setEmailError('This email is already registered');
      } else if (errorMessage.toLowerCase().includes('phone') && errorMessage.toLowerCase().includes('already')) {
        setPhoneError('This phone number is already registered');
      } else if (errorMessage.toLowerCase().includes('email')) {
        setEmailError(errorMessage);
      } else if (errorMessage.toLowerCase().includes('phone')) {
        setPhoneError(errorMessage);
      } else {
        // Generic error - show as alert
        Alert.alert('Signup Failed', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = async () => {
    // Validate pen name before proceeding for authors
    if (!penName.trim()) {
      Alert.alert('Required', 'Please enter your pen name before using social sign-in');
      return;
    }

    if (penName.trim().length < 2) {
      Alert.alert('Invalid', 'Pen name must be at least 2 characters');
      return;
    }

    try {
      setLoading(true);
      
      const authInfo = await socialAuthHelper.signInWithGoogle();
      if (!authInfo) {
        setLoading(false);
        return; // User cancelled
      }
      const token = authInfo.idToken;
      
      // Call backend social auth endpoint with pen name
      const result = await authService.socialAuth({
        provider: 'google',
        idToken: token,
        role: 'author',
        penName: penName,
      });
      
      // Check if profile is incomplete
      if ('status' in result && result.status === 'INCOMPLETE_PROFILE') {
        const incompleteResult = result as IncompleteProfileResponse;
        navigation.navigate('CompleteProfile', {
          tempUserId: incompleteResult.data.tempUserId,
          missingFields: incompleteResult.data.missingFields,
          userData: incompleteResult.data.userData,
          role: 'author',
        });
      } else {
        // Complete profile - check if user is new or existing
        const successResult = result as AuthResponse;
        
        // Check if user has genre preferences (existing user vs new user)
        try {
          const userGenres = await authService.getUserGenrePreferences();
          if (userGenres && userGenres.length > 0) {
            // Existing user with genres - go to home
            navigation.reset({
              index: 0,
              routes: [{ name: 'HomepageAuthor' as never }],
            });
          } else {
            // New user without genres - go to genre preferences
            navigation.navigate('GenrePreferences');
          }
        } catch (error) {
          // If we can't get genres, assume new user
          navigation.navigate('GenrePreferences');
        }
      }
    } catch (error: any) {
      Alert.alert(
        'Authentication Failed',
        error?.message || 'An error occurred during Google sign-in'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Sign Up</Text>
          <Text style={styles.subtitle}>
            Enter your details to create account
          </Text>

          {/* Name Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Name</Text>
            <View style={[styles.inputWrapper, nameError && styles.inputError]}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.inputText}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor={colors.inputText}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setNameError('');
                }}
              />
            </View>
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
          </View>

          {/* Pen Name Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Pen Name</Text>
            <View style={[styles.inputWrapper, penNameError && styles.inputError]}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.inputText}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter your pen name"
                placeholderTextColor={colors.inputText}
                value={penName}
                onChangeText={(text) => {
                  setPenName(text);
                  setPenNameError('');
                }}
              />
            </View>
            {penNameError ? <Text style={styles.errorText}>{penNameError}</Text> : null}
          </View>

          {/* Email Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={[styles.inputWrapper, emailError && styles.inputError]}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={colors.inputText}
                style={styles.inputIcon}
              />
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
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
          </View>

          {/* Phone Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone</Text>
            <View style={[styles.inputWrapper, phoneError && styles.inputError]}>
              <Ionicons
                name="call-outline"
                size={20}
                color={colors.inputText}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Phone"
                placeholderTextColor={colors.inputText}
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  setPhoneError('');
                }}
                keyboardType="phone-pad"
              />
            </View>
            {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputWrapper, passwordError && styles.inputError]}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={colors.inputText}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Password (6+ chars)"
                placeholderTextColor={colors.inputText}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setPasswordError('');
                }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={20}
                  color={colors.inputText}
                />
              </TouchableOpacity>
            </View>
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
          </View>

          {/* Terms Checkbox */}
          <View style={styles.checkboxContainer}>
            <TouchableOpacity
              onPress={() => setAgreeToTerms(!agreeToTerms)}
              activeOpacity={0.7}
              style={styles.checkboxWrapper}
            >
              <View
                style={[
                  styles.checkbox,
                  agreeToTerms && styles.checkboxChecked,
                ]}
              >
                {agreeToTerms && (
                  <Ionicons name="checkmark" size={12} color={colors.black} />
                )}
              </View>
            </TouchableOpacity>
            <Text style={styles.checkboxText}>
              I agree to{' '}
              <Text
                style={styles.linkText}
                onPress={() => setShowTermsModal(true)}
              >
                Terms & Conditions
              </Text>
            </Text>
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity
            style={[styles.signupButton, loading && styles.signupButtonDisabled]}
            onPress={handleSignUp}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <Text style={styles.signupButtonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          {/* Social Sign Up */}
          <Text style={styles.socialText}>Sign Up with</Text>
          <View style={styles.socialButtons}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleSocialSignup()}
              activeOpacity={0.8}
            >
              <Ionicons name="logo-google" size={24} color={colors.black} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Terms Bottom Sheet */}
      <TermsBottomSheet
        visible={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        userRole="writer"
      />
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
  scrollContent: {
    paddingHorizontal: 38,
    paddingTop: 60,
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
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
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
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.white,
    padding: 0,
  },
  dropdownIcon: {
    marginLeft: 8,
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
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  checkboxWrapper: {
    marginRight: 12,
    paddingTop: 2,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.black,
  },
  checkboxText: {
    fontSize: 16,
    color: colors.white,
    flex: 1,
  },
  linkText: {
    color: colors.primary,
  },
  signupButton: {
    backgroundColor: colors.primary,
    borderRadius: 36,
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  signupButtonDisabled: {
    opacity: 0.6,
  },
  signupButtonText: {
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
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});