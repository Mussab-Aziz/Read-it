import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
  InteractionManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react-native';
import { API_ENDPOINTS } from '../../config/api';
import authService from '../../services/authService';

interface DeleteAccountScreenProps {
  navigation: any;
}

export default function DeleteAccountScreen({ navigation }: DeleteAccountScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to permanently delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const token = await authService.getToken();
              if (!token) {
                Alert.alert('Error', 'You must be logged in to delete your account');
                return;
              }

              const response = await fetch(API_ENDPOINTS.AUTH.DELETE_ACCOUNT, {
                method: 'DELETE',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ password }),
              });

              const data = await response.json();

              if (response.ok) {
                Alert.alert(
                  'Account Deleted',
                  'Your account has been permanently deleted.',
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
                Alert.alert('Error', data.message || 'Failed to delete account');
              }
            } catch (error) {
              console.error('Delete account error:', error);
              Alert.alert('Error', 'An error occurred while deleting your account');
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
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delete Account</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <AlertTriangle size={24} color="#353833" strokeWidth={2} />
          <View style={styles.warningTextContainer}>
            <Text style={styles.warningTitle}>Important: This action is permanent</Text>
            <Text style={styles.warningSubtitle}>it cannot be undone</Text>
          </View>
        </View>

        {/* What Happens Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What Happens when you Delete:</Text>
          
          <View style={styles.listItem}>
            <Text style={styles.listNumber}>1:</Text>
            <Text style={styles.listText}>Your profile and Content will be deleted immediately</Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.listNumber}>2:</Text>
            <Text style={styles.listText}>You will lose all data of your saved books and progress</Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.listNumber}>3:</Text>
            <Text style={styles.listText}>Any pending earnings or sales data will be forfeited</Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.listNumber}>4:</Text>
            <Text style={styles.listText}>This action cannot be reversed</Text>
          </View>
        </View>

        {/* Confirm Decision Section */}
        <View style={styles.section}>
          <Text style={styles.confirmTitle}>Confirm your Decision</Text>

          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Lock size={20} color="#353833" strokeWidth={2} style={styles.lockIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <Eye size={20} color="#353833" strokeWidth={2} />
                ) : (
                  <EyeOff size={20} color="#353833" strokeWidth={2} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Delete Button */}
          <TouchableOpacity
            style={[styles.deleteButton, loading && styles.buttonDisabled]}
            onPress={handleDelete}
            activeOpacity={0.8}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FDFCF7" />
            ) : (
              <Text style={styles.deleteButtonText}>Delete My Account</Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    backgroundColor: '#3A3A3A',
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#D9D9D9',
    fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium' }),
    letterSpacing: 0.72,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
    backgroundColor: '#FFF',
  },
  warningBanner: {
    backgroundColor: '#FFD21D',
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  warningTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  warningSubtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  listNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginRight: 8,
  },
  listText: {
    fontSize: 14,
    fontWeight: '300',
    color: '#000',
    flex: 1,
  },
  confirmTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 21,
    paddingHorizontal: 12,
    backgroundColor: '#FFF',
    height: 50,
  },
  lockIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    paddingVertical: 8,
  },
  deleteButton: {
    backgroundColor: '#F53535',
    borderRadius: 5,
    paddingVertical: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FDFCF7',
    letterSpacing: 0.45,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 5,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
    letterSpacing: 0.45,
  },
});