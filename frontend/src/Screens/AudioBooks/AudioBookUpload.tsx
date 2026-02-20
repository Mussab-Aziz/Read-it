import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// FIX: Resolves the "Cannot find name 'width'" error from your screenshot
const { width } = Dimensions.get('window');

const AddAudioBook: React.FC = () => {
  const [sellingPrice, setSellingPrice] = useState('10');
  const platformFee = 2;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#2D2B2B" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Audio Book</Text>
          <View style={{ width: 30 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Book Cover Placeholder */}
          <TouchableOpacity style={styles.coverPlaceholder}>
            <Text style={styles.coverText}>Book Cover</Text>
          </TouchableOpacity>

          {/* Form Fields */}
          <View style={styles.formSection}>
            <InputField label="Book Title" placeholder="Rich dad poor dad" />
            <InputField label="Author Name" placeholder="Tolstoy" />
            <InputField 
              label="Description" 
              placeholder="Briefly describe the audio experience........" 
              multiline 
            />
            <InputField label="Publisher" placeholder="Rehan Ahmed" />
            <InputField label="Language" placeholder="English" />
          </View>

          {/* Upload Section */}
          <Text style={styles.sectionLabel}>Upload Audio Files</Text>
          <Text style={styles.subLabel}>Supported formats: .mp3, .wav or .m4a</Text>
          <TouchableOpacity style={styles.uploadBox}>
            <Icon name="cloud-upload" size={40} color="#3B82F6" />
            <Text style={styles.uploadText}>Select your file to start uploading</Text>
            <Text style={styles.orText}>OR</Text>
            <View style={styles.browseButton}>
              <Text style={styles.browseText}>Browse files</Text>
            </View>
          </TouchableOpacity>

          {/* Categories & Tags */}
          <View style={styles.chipSection}>
            <Text style={styles.sectionLabel}>Categories</Text>
            <View style={styles.chipRow}>
              <Chip label="Action" />
              <Chip label="Horror" />
              <Chip label="Sci-Fi" />
              <Chip label="Comedy" />
              <Chip label="Business & Finance" selected />
              <Chip label="Self-Help" selected />
            </View>

            <Text style={styles.sectionLabel}>Tags</Text>
            <View style={styles.chipRow}>
              <Chip label="Business & Finance" />
              <Chip label="Motivational" />
              <Chip label="Self-Help" />
              <Chip label="Money Making" selected />
            </View>
          </View>

          {/* Pricing Section */}
          <View style={styles.pricingRow}>
            <View style={styles.priceInputGroup}>
              <Text style={styles.infoLabel}>Selling Price</Text>
              <TextInput 
                style={styles.priceInput} 
                value={`$${sellingPrice}`} 
                onChangeText={(t) => setSellingPrice(t.replace('$', ''))}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.priceInputGroup}>
              <Text style={styles.infoLabel}>Platform fee</Text>
              <TextInput style={styles.priceInput} value="$02" editable={false} />
            </View>
          </View>

          <View style={styles.earningsCard}>
            <Text style={styles.earningsLabel}>Your earnings</Text>
            <Text style={styles.earningsValue}>$08</Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={styles.submitButton}>
            <Text style={styles.submitText}>Submit</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// --- Sub-components ---

const InputField = ({ label, placeholder, multiline = false }: any) => (
  <View style={styles.inputContainer}>
    <Text style={styles.inputLabelText}>{label}</Text>
    <TextInput
      style={[styles.textInput, multiline && { height: 80, textAlignVertical: 'top' }]}
      placeholder={placeholder}
      placeholderTextColor="#555"
      multiline={multiline}
    />
  </View>
);

const Chip = ({ label, selected = false }: { label: string; selected?: boolean }) => (
  <TouchableOpacity style={[styles.chip, selected && styles.chipSelected]}>
    {selected && <Icon name="check" size={14} color="#000" style={{ marginRight: 4 }} />}
    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2D2B2B' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15 },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  scrollContent: { padding: 20 },
  coverPlaceholder: { 
    width: '100%', height: 180, backgroundColor: '#333', 
    borderWidth: 1, borderColor: '#555', justifyContent: 'center', alignItems: 'center', borderRadius: 8 
  },
  coverText: { color: '#F3C15F', fontSize: 18, fontWeight: '600' },
  formSection: { marginTop: 20, borderBottomWidth: 1, borderBottomColor: '#444', paddingBottom: 10 },
  inputContainer: { marginBottom: 15 },
  inputLabelText: { color: '#888', fontSize: 12, marginBottom: 2 },
  textInput: { color: '#FFF', borderBottomWidth: 1, borderBottomColor: '#555', paddingVertical: 5 },
  sectionLabel: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginTop: 25 },
  subLabel: { color: '#888', fontSize: 12, marginBottom: 15 },
  uploadBox: { backgroundColor: '#333', borderRadius: 10, padding: 25, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#555' },
  uploadText: { color: '#FFF', marginTop: 10, fontSize: 13 },
  orText: { color: '#666', marginVertical: 5, fontSize: 11 },
  browseButton: { backgroundColor: '#FFF', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 5 },
  browseText: { color: '#3B82F6', fontWeight: 'bold', fontSize: 12 },
  chipSection: { marginTop: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  chip: { backgroundColor: '#FFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 10, marginBottom: 10 },
  chipSelected: { backgroundColor: '#F3C15F' },
  chipText: { color: '#333', fontSize: 12, fontWeight: '600' },
  chipTextSelected: { color: '#000' },
  pricingRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  priceInputGroup: { width: '45%' },
  infoLabel: { color: '#AAA', fontSize: 12 },
  priceInput: { color: '#FFF', borderBottomWidth: 1, borderBottomColor: '#555', fontSize: 16 },
  earningsCard: { backgroundColor: '#F3C15F', flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderRadius: 8, marginTop: 20 },
  earningsLabel: { color: '#333', fontWeight: 'bold' },
  earningsValue: { color: '#000', fontWeight: 'bold', fontSize: 18 },
  submitButton: { backgroundColor: '#F3C15F', paddingVertical: 15, borderRadius: 10, marginTop: 30, alignItems: 'center', marginBottom: 20 },
  submitText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
});

export default AddAudioBook;