import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  InteractionManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '../../components/Icon';
import { colors } from '../../theme';
import { API_ENDPOINTS } from '../../config/api';
import authService from '../../services/authService';

interface DeactivateAccountScreenProps {
  navigation: any;
}

export default function DeactivateAccountScreen({ navigation }: DeactivateAccountScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDeactivate = async () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    Alert.alert(
      'Confirm Deactivation',
      'Are you sure you want to deactivate your account? You can reactivate it by logging in within 30 days.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Deactivate',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const token = await authService.getToken();
              if (!token) {
                Alert.alert('Error', 'You must be logged in to deactivate your account');
                return;
              }

              const response = await fetch(API_ENDPOINTS.AUTH.DEACTIVATE_ACCOUNT, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ password }),
              });

              const data = await response.json();

              if (response.ok) {
                Alert.alert(
                  'Account Deactivated',
                  'Your account has been deactivated successfully. You can reactivate it by logging in within 30 days.',
                  [
                    {
                      text: 'OK',
                      onPress: () => {
                        InteractionManager.runAfterInteractions(async () => {
                          await authService.logout();
                          navigation.reset({
                            index: 0,
                            routes: [{ name: 'LoginPage' }],
                          });
                        });
                      },
                    },
                  ]
                );
              } else {
                Alert.alert('Error', data.message || 'Failed to deactivate account');
              }
            } catch (error) {
              console.error('Deactivate account error:', error);
              Alert.alert('Error', 'An error occurred while deactivating your account');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="ArrowLeft" size={28} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Deactivate Account</Text>
        </View>

        {/* Main Card */}
        <View style={styles.card}>
          {/* Warning Banner */}
          <View style={styles.warningBanner}>
            <View style={styles.warningIconContainer}>
              <Text style={styles.warningIcon}>⚠</Text>
            </View>
            <Text style={styles.warningText}>Important: Please read Carefully</Text>
          </View>

          {/* What Happens Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What Happens when you Deactivate:</Text>
            <View style={styles.listContainer}>
              <Text style={styles.listItem}>
                <Text style={styles.listNumber}>1: </Text>
                <Text style={styles.listText}>Your profile and Content will be hidden immediately</Text>
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.listNumber}>2: </Text>
                <Text style={styles.listText}>You will lose access to all your saved books and progress</Text>
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.listNumber}>3: </Text>
                <Text style={styles.listText}>Your account can be reactivated by logging in within 30 days</Text>
              </Text>
              <Text style={styles.listItem}>
                <Text style={styles.listNumber}>4: </Text>
                <Text style={styles.listText}>Your data will be permanently deleted after 30 days</Text>
              </Text>
            </View>
          </View>

          {/* Confirm Decision Section */}
          <View style={[styles.section, { marginTop: 24 }]}>
            <Text style={styles.sectionTitle}>Confirm your Decision</Text>

            {/* Password Input */}
            <View style={styles.passwordSection}>
              <Text style={styles.label}>Enter your Password</Text>
              <View style={styles.passwordInputWrapper}>
                <Icon name="Lock" size={24} color={colors.text.muted} style={styles.lockIcon} />
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.text.tertiary}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Icon
                    name={showPassword ? 'Eye' : 'EyeOff'}
                    size={20}
                    color={colors.text.muted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Deactivate Button */}
            <TouchableOpacity
              style={[styles.deactivateButton, loading && styles.buttonDisabled]}
              onPress={handleDeactivate}
              activeOpacity={0.8}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FDFCF7" />
              ) : (
                <Text style={styles.deactivateButtonText}>Deactivate My Account</Text>
              )}
            </TouchableOpacity>

            {/* Cancel Button */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    marginBottom: 32,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#D9D9D9',
    // CHANGED: Replaced custom/generic font with a system default for CLI compatibility
    fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium' }), 
    letterSpacing: 0.72,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 5,
    padding: 20,
    marginBottom: 32,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  warningBanner: {
    backgroundColor: '#FFD21D',
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 24,
  },
  warningIconContainer: {
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningIcon: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  warningText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  listContainer: {
    gap: 8,
  },
  listItem: {
    fontSize: 14,
    color: '#000',
    lineHeight: 20,
  },
  listNumber: {
    fontWeight: '600',
    color: '#000',
  },
  listText: {
    fontWeight: '300',
    color: '#000',
  },
  passwordSection: {
    marginTop: 16,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#212020',
    marginBottom: 8,
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 25,
    paddingHorizontal: 12,
    height: 43,
    backgroundColor: '#FFF',
  },
  lockIcon: {
    marginRight: 8,
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 8,
    paddingHorizontal: 4,
    // Add padding to fix text clipping on Android TextInput
    paddingTop: Platform.OS === 'android' ? 0 : 8, 
    paddingBottom: Platform.OS === 'android' ? 0 : 8,
  },
  deactivateButton: {
    backgroundColor: '#F53535',
    borderRadius: 5,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  deactivateButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FDFCF7',
    letterSpacing: 0.45,
  },
  cancelButton: {
    backgroundColor: '#FDFCF7',
    borderRadius: 5,
    height: 58,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#161010',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
    letterSpacing: 0.45,
  },
});