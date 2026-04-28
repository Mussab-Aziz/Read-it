import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
  Platform,
  Image,
  KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  Camera, 
  User, 
  Mail, 
  Phone, 
  MapPin,
  FileText,
  PenTool // Added PenTool icon for the Pen Name field
} from 'lucide-react-native';

export default function EditProfileScreen() {
  // State for form fields
  const [name, setName] = useState('Sabrina Aryan');
  const [penName, setPenName] = useState('The Ronin'); // Added State for Pen Name
  const [email, setEmail] = useState('SabrinaAry208@gmail.com');
  const [phone, setPhone] = useState('+1 234 567 890');
  const [location, setLocation] = useState('New York, USA');
  const [bio, setBio] = useState('Avid reader and occasional writer. Love sci-fi and mystery novels.');

  // Reusable Input Component
  const InputField = ({ label, value, onChangeText, icon: Icon, multiline = false }: any) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, multiline && styles.textAreaWrapper]}>
        <View style={styles.iconBox}>
          <Icon size={20} color="#888" />
        </View>
        <TextInput
          style={[styles.input, multiline && styles.textArea]}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor="#666"
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity style={styles.saveHeaderButton}>
          <Text style={styles.saveHeaderText}>Done</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Avatar Edit Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
               {/* Placeholder for user image */}
              <View style={styles.avatarPlaceholder}>
                 <User size={60} color="#D4AF37" strokeWidth={1} />
              </View>
              
              {/* Camera Button Badge */}
              <TouchableOpacity style={styles.cameraBadge} activeOpacity={0.8}>
                <Camera size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity>
              <Text style={styles.changePhotoText}>Change Profile Photo</Text>
            </TouchableOpacity>
          </View>

          {/* Form Fields */}
          <View style={styles.formSection}>
            <InputField 
              label="Full Name" 
              value={name} 
              onChangeText={setName} 
              icon={User} 
            />

            {/* Added Author Pen Name Field */}
            <InputField 
              label="Author Pen Name" 
              value={penName} 
              onChangeText={setPenName} 
              icon={PenTool} 
            />
            
            <InputField 
              label="Email Address" 
              value={email} 
              onChangeText={setEmail} 
              icon={Mail} 
            />

            <InputField 
              label="Phone Number" 
              value={phone} 
              onChangeText={setPhone} 
              icon={Phone} 
            />

            <InputField 
              label="Location" 
              value={location} 
              onChangeText={setLocation} 
              icon={MapPin} 
            />

            <InputField 
              label="Bio" 
              value={bio} 
              onChangeText={setBio} 
              icon={FileText} 
              multiline={true}
            />
          </View>

          {/* Bottom Action Button */}
          <TouchableOpacity style={styles.saveButton} activeOpacity={0.8}>
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A', // Dark Theme Background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFF',
    letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  saveHeaderButton: {
    padding: 4,
  },
  saveHeaderText: {
    color: '#D4AF37', // Gold text for "Done"
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  // Avatar Styles
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#D4AF37', // Gold Border
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#252525',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#3B82F6', // Blue badge (matching the Edit Profile button from original screen)
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#1A1A1A',
  },
  changePhotoText: {
    color: '#D4AF37',
    fontSize: 14,
    fontWeight: '600',
  },
  // Form Styles
  formSection: {
    gap: 20,
    marginBottom: 30,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    color: '#AAA',
    fontSize: 14,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    height: 56,
  },
  textAreaWrapper: {
    height: 120,
    alignItems: 'flex-start',
    paddingTop: 12,
  },
  iconBox: {
    width: 48,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    // For multiline, we adjust icon alignment
    paddingTop: 0, 
  },
  input: {
    flex: 1,
    color: '#FFF',
    fontSize: 16,
    height: '100%',
    paddingRight: 16,
  },
  textArea: {
    paddingTop: 4, // Align text with icon roughly
  },
  // Save Button
  saveButton: {
    backgroundColor: '#D4AF37', // Gold Primary Button
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});