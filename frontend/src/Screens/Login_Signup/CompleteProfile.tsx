import React, { useState, useEffect } from 'react';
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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import authService from '../../services/authService';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../App';

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#D9D9D9',
  inputBorder: '#CCCCCC',
  inputText: '#CACACA',
  black: '#000000',
};

type CompleteProfileProps = NativeStackScreenProps<RootStackParamList, 'CompleteProfile'>;

export default function CompleteProfile({ navigation, route }: CompleteProfileProps) {
  // Validate route params
  const params = route?.params as any;
  if (!params?.tempUserId || !params?.missingFields || !params?.userData || !params?.role) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={styles.errorText}>Invalid navigation data. Please try again.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { tempUserId, missingFields, userData, role } = params;

  const [name, setName] = useState(userData?.name || '');
  const [phone, setPhone] = useState('');
  const [penName, setPenName] = useState(userData?.penName || '');
  const [loading, setLoading] = useState(false);

  // Error states
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [penNameError, setPenNameError] = useState('');

  const needsName = missingFields?.includes('name') ?? false;
  const needsPhone = missingFields?.includes('phone') ?? false;
  const needsPenName = role === 'author' && !penName.trim();

  const validateForm = (): boolean => {
    let isValid = true;

    // Reset errors
    setNameError('');
    setPhoneError('');
    setPenNameError('');

    // Validate name if needed
    if (needsName && !name.trim()) {
      setNameError('Name is required');
      isValid = false;
    } else if (needsName && name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      isValid = false;
    }

    // Validate phone if needed
    if (needsPhone && !phone.trim()) {
      setPhoneError('Phone number is required');
      isValid = false;
    } else if (needsPhone && !/^\+?[\d\s\-\(\)]+$/.test(phone)) {
      setPhoneError('Please enter a valid phone number');
      isValid = false;
    }

    // Validate pen name for authors
    if (role === 'author' && !penName.trim()) {
      setPenNameError('Pen name is required for authors');
      isValid = false;
    } else if (role === 'author' && penName.trim().length < 2) {
      setPenNameError('Pen name must be at least 2 characters');
      isValid = false;
    }

    return isValid;
  };

  const handleCompleteProfile = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await authService.completeProfile({
        tempUserId,
        name: needsName ? name.trim() : undefined,
        phone: needsPhone ? phone.trim() : undefined,
        penName: role === 'author' ? penName.trim() : undefined,
      });

      if (response?.status === 'success') {
        // Navigate to genre preferences
        navigation.navigate('GenrePreferences', { userId: tempUserId });
      } else {
        throw new Error(response?.message || 'Failed to complete profile. Please try again.');
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to complete profile. Please try again.';
      Alert.alert('Error', errorMessage);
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
          {/* Profile Image */}
          {userData?.profileImage && (
            <View style={styles.profileImageContainer}>
              <Image
                source={{ uri: userData.profileImage }}
                style={styles.profileImage}
              />
            </View>
          )}

          <Text style={styles.title}>Complete Your Profile</Text>
          <Text style={styles.subtitle}>
            We need a bit more information to set up your account
          </Text>

          {/* Email Display (if available) */}
          {userData?.email && (
            <View style={styles.infoContainer}>
              <Ionicons name="mail" size={20} color={colors.primary} />
              <Text style={styles.infoText}>{userData.email}</Text>
            </View>
          )}

          {/* Name Input - only show if missing */}
          {needsName && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Name *</Text>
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
          )}

          {/* Phone Input - always show if missing */}
          {needsPhone && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Phone Number *</Text>
              <View style={[styles.inputWrapper, phoneError && styles.inputError]}>
                <Ionicons
                  name="call-outline"
                  size={20}
                  color={colors.inputText}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your phone number"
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
          )}

          {/* Pen Name Input - only for authors */}
          {role === 'author' && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Pen Name *</Text>
              <View style={[styles.inputWrapper, penNameError && styles.inputError]}>
                <Ionicons
                  name="create-outline"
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
          )}

          {/* Complete Profile Button */}
          <TouchableOpacity
            style={[styles.completeButton, loading && styles.completeButtonDisabled]}
            onPress={handleCompleteProfile}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <Text style={styles.completeButtonText}>Complete Profile</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.requiredNote}>* Required fields</Text>
        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 38,
    paddingTop: 40,
    paddingBottom: 40,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.white,
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(243, 189, 85, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    gap: 12,
  },
  infoText: {
    fontSize: 16,
    color: colors.white,
    flex: 1,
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
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.white,
    padding: 0,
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
  completeButton: {
    backgroundColor: colors.primary,
    borderRadius: 36,
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  completeButtonDisabled: {
    opacity: 0.6,
  },
  completeButtonText: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.black,
  },
  requiredNote: {
    fontSize: 14,
    color: colors.inputText,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
