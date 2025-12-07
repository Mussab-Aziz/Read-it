import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import authService from '../../services/authService';

interface RouteParams {
  token?: string;
}

const ResetPasswordPage: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [token, setToken] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  // Get token from route params (from deep link)
  useEffect(() => {
    const params = route.params as RouteParams;
    if (params?.token) {
      setToken(params.token);
      console.log('✅ Reset token received from deep link');
    }
  }, [route.params]);

  const validateInputs = (): boolean => {
    if (!token.trim()) {
      Alert.alert('Error', 'Reset token is required. Please use the link from your email.');
      return false;
    }

    if (!newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert('Error', 'Please fill in all password fields');
      return false;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return false;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    return true;
  };

  const handleResetPassword = async () => {
    if (!validateInputs()) {
      return;
    }

    setLoading(true);
    try {
      const response = await authService.resetPassword(token, newPassword, confirmPassword);
      
      Alert.alert(
        'Success',
        'Your password has been reset successfully! Please login with your new password.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate to login page
              navigation.navigate('LoginPage' as never);
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Reset password error:', error);
      Alert.alert(
        'Error',
        error.message || 'Failed to reset password. The link may have expired or is invalid.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Reset Password</Text>
              <Text style={styles.subtitle}>
                Enter your new password below
              </Text>
            </View>

            {/* Token Input (6-digit code) */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>6-Digit Reset Code</Text>
              <TextInput
                style={styles.input}
                placeholder="000000"
                placeholderTextColor="#666"
                value={token}
                onChangeText={(text) => setToken(text.replace(/[^0-9]/g, '').slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Text style={styles.helperText}>
                {token.length === 6 ? '✅ Code entered' : 'Enter the 6-digit code from your email'}
              </Text>
            </View>

            {/* New Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>New Password</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <Eye size={20} color="#CACACA" />
                  ) : (
                    <EyeOff size={20} color="#CACACA" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Confirm New Password</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <Eye size={20} color="#CACACA" />
                  ) : (
                    <EyeOff size={20} color="#CACACA" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Password Requirements */}
            <View style={styles.requirementsBox}>
              <Text style={styles.requirementsTitle}>Password Requirements:</Text>
              <Text style={styles.requirementText}>• At least 6 characters long</Text>
              <Text style={styles.requirementText}>• Passwords must match</Text>
            </View>

            {/* Reset Button */}
            <TouchableOpacity
              style={[styles.resetButton, loading && styles.resetButtonDisabled]}
              onPress={handleResetPassword}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.resetButtonText}>Reset Password</Text>
              )}
            </TouchableOpacity>

            {/* Back to Login */}
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.navigate('LoginPage' as never)}
            >
              <Text style={styles.backButtonText}>Back to Login</Text>
            </TouchableOpacity>
          </View>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#D9D9D9',
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#D9D9D9',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#3A3A3A',
    borderRadius: 36,
    padding: 18,
    fontSize: 18,
    borderWidth: 2,
    borderColor: '#CCCCCC',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 4,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3A3A3A',
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#CCCCCC',
  },
  passwordInput: {
    flex: 1,
    padding: 18,
    fontSize: 16,
    color: '#FFFFFF',
  },
  eyeIcon: {
    padding: 15,
  },
  helperText: {
    fontSize: 12,
    color: '#CACACA',
    marginTop: 5,
    textAlign: 'center',
  },
  requirementsBox: {
    backgroundColor: '#2A2A2A',
    borderLeftWidth: 4,
    borderLeftColor: '#F3BD55',
    padding: 15,
    borderRadius: 5,
    marginBottom: 20,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F3BD55',
    marginBottom: 5,
  },
  requirementText: {
    fontSize: 12,
    color: '#D9D9D9',
    marginTop: 2,
  },
  resetButton: {
    backgroundColor: '#F3BD55',
    borderRadius: 36,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
    minHeight: 56,
    justifyContent: 'center',
  },
  resetButtonDisabled: {
    backgroundColor: '#9A8A5C',
    opacity: 0.7,
  },
  resetButtonText: {
    color: '#0F0D0D',
    fontSize: 20,
    fontWeight: '700',
  },
  backButton: {
    padding: 15,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#F3BD55',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ResetPasswordPage;
