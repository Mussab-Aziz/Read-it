import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// FIX: Resolves the "Cannot find name 'width'" error from your screenshot
const { width } = Dimensions.get('window');

interface SelectionBoxProps {
  label: string;
  subLabel: string;
  icon: string;
}

const CreateCoReadingPage: React.FC = () => {
  const [sessionName, setSessionName] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#222" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Co-Reading Page</Text>
          <View style={{ width: 30 }} /> {/* Spacer for centering */}
        </View>

        <View style={styles.content}>
          {/* 1. Session Name Input */}
          <Text style={styles.inputLabel}>Enter Session Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Enter session name"
            placeholderTextColor="#666"
            value={sessionName}
            onChangeText={setSessionName}
          />

          {/* 2. Select a Book */}
          <Text style={styles.sectionStep}>1. Select a Book</Text>
          <SelectionBox 
            label="Choose Book" 
            subLabel="Pick A Book From Library" 
            icon="book-outline" 
          />

          {/* 3. Select Co-Readers */}
          <Text style={styles.sectionStep}>2. Select Co-Readers</Text>
          <SelectionBox 
            label="Choose Friend" 
            subLabel="Pick A Friend from Friend List" 
            icon="account-outline" 
          />
        </View>

        {/* --- Launch Button --- */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.launchButton}>
            <Text style={styles.launchButtonText}>launch Seasion</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// Reusable Selection Component matching your UI design
const SelectionBox: React.FC<SelectionBoxProps> = ({ label, subLabel, icon }) => (
  <TouchableOpacity style={styles.selectionCard}>
    <View style={styles.iconBackground}>
      <Icon name={icon} size={30} color="#FFD700" />
    </View>
    <View style={styles.selectionTextContainer}>
      <Text style={styles.selectionLabel}>{label}</Text>
      <Text style={styles.selectionSubLabel}>{subLabel}</Text>
    </View>
    <Icon name="chevron-right" size={24} color="#FFF" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D2B2B', // Dark theme matching your screenshot
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: 60,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '500',
  },
  content: {
    paddingHorizontal: 25,
    paddingTop: 20,
  },
  inputLabel: {
    color: '#AAA',
    fontSize: 16,
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: '#333',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#FFF',
    borderWidth: 1,
    borderColor: '#FFD700',
    marginBottom: 30,
  },
  sectionStep: {
    color: '#888',
    fontSize: 16,
    marginBottom: 15,
  },
  selectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#FFD700',
    marginBottom: 30,
    width: '100%',
  },
  iconBackground: {
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    padding: 10,
    borderRadius: 10,
  },
  selectionTextContainer: {
    flex: 1,
    marginLeft: 15,
  },
  selectionLabel: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  selectionSubLabel: {
    color: '#AAA',
    fontSize: 12,
    marginTop: 2,
  },
  footer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  launchButton: {
    backgroundColor: '#F3C15F',
    width: width * 0.85, // Correctly using the width constant
    paddingVertical: 15,
    borderRadius: 15,
    alignItems: 'center',
  },
  launchButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default CreateCoReadingPage;