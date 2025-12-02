import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  // Image is imported but not used, keeping for completeness
  Image, 
  Platform, // Impor
  // t Platform for better SafeArea handling if needed, though not strictly required here
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import from 'react-native-vector-icons' instead of '@expo/vector-icons'
// Install this dependency: npm install react-native-vector-icons && npx react-native link react-native-vector-icons
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; 

// Define the component's expected properties
interface DeleteAccountScreenProps {
  onBack?: () => void;
  onConfirm?: (password: string) => void;
}

export default function DeleteAccountScreen({
  onBack,
  onConfirm,
}: DeleteAccountScreenProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleDelete = () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }
    // Call the confirmation handler with the entered password
    onConfirm?.(password);
  };

  const handleCancel = () => {
    Alert.alert('Cancel', 'Account deletion cancelled', [
      { text: 'OK', onPress: onBack },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      {/* On Android, SafeAreaView only applies to padding, so a common pattern is to wrap the header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <MaterialIcons name="chevron-left" size={28} color="#D9D9D9" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delete Account</Text>
        {/* Placeholder to balance the header layout */}
        <View style={{ width: 28 }} /> 
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <MaterialIcons name="warning" size={24} color="#353833" />
          <View style={styles.warningTextContainer}>
            <Text style={styles.warningTitle}>Important: This action is permanent</Text>
            <Text style={styles.warningSubtitle}>it cannot be undone</Text>
          </View>
        </View>

        {/* What Happens Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What Happens when you Deactivate:</Text>
          
          <View style={styles.listItem}>
            <Text style={styles.listNumber}>1:</Text>
            <Text style={styles.listText}>Your profile and Content will be deleted immediately</Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.listNumber}>2:</Text>
            <Text style={styles.listText}>You will lose all data of your all saved books and progess</Text>
          </View>

          <View style={styles.listItem}>
            <Text style={styles.listNumber}>3:</Text>
            <Text style={styles.listText}>Any pending earnings or sales data will be for fited</Text>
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
              <MaterialIcons name="lock" size={20} color="#353833" style={styles.lockIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                // TextInput props are the same in both environments
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <MaterialIcons
                  name={showPassword ? 'visibility' : 'visibility-off'}
                  size={20}
                  color="#353833"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Delete Button */}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <Text style={styles.deleteButtonText}>Deleted My Account</Text>
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            activeOpacity={0.8}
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
    backgroundColor: '#FFF',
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
    // CHANGED: Replaced custom font 'Inknut Antiqua' with a system default
    fontFamily: Platform.select({ ios: 'System', android: 'sans-serif-medium' }), 
    letterSpacing: 0.72,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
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