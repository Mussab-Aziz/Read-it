import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Types for bottom navigation
interface NavItemProps {
  icon: string;
  label: string;
}

const CreateShortScreen: React.FC = () => {
  const [quote, setQuote] = useState('');
  const [tags, setTags] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Short</Text>
          <TouchableOpacity style={styles.postButton}>
            <Text style={styles.postButtonText}>Post</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* --- Content Area --- */}
        <View style={styles.content}>
          {/* Book Tag */}
          <View style={styles.bookTagContainer}>
            <View style={styles.bookTag}>
              <Icon name="book-open-variant" size={16} color="#FFD700" />
              <Text style={styles.bookTagText}>Lords Of the rings</Text>
            </View>
          </View>

          {/* Quote Input */}
          <TextInput
            style={styles.quoteInput}
            placeholder="Type Your quote or excerpt here"
            placeholderTextColor="#666"
            multiline
            value={quote}
            onChangeText={setQuote}
          />

          {/* Tags Input Area */}
          <View style={styles.tagsWrapper}>
            <View style={styles.tagsInputBox}>
              <Icon name="pound" size={18} color="#FFD700" />
              <TextInput
                style={styles.tagInput}
                placeholder="Add Tags (e.g .#wisdom #strategy)"
                placeholderTextColor="#999"
                value={tags}
                onChangeText={setTags}
              />
            </View>
            <Text style={styles.charCount}>{quote.length}/500</Text>
          </View>
        </View>

        {/* --- Bottom Toolbar --- */}
        <View style={styles.bottomToolbar}>
          <ToolbarItem icon="book-outline" label="Tag Book" />
          <ToolbarItem icon="home-outline" label="Home" />
          <ToolbarItem icon="format-align-center" label="Align" />
          <ToolbarItem icon="format-size" label="Size" />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

// Reusable Toolbar Component
const ToolbarItem: React.FC<NavItemProps> = ({ icon, label }) => (
  <TouchableOpacity style={styles.toolbarItem}>
    <Icon name={icon} size={26} color="#FFD700" />
    <Text style={styles.toolbarLabel}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#222222',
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
    fontWeight: '600',
  },
  postButton: {
    backgroundColor: '#FFD700',
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  postButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#444',
    width: '100%',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  bookTagContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  bookTag: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  bookTagText: {
    color: '#FFF',
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '500',
  },
  quoteInput: {
    color: '#FFF',
    fontSize: 22,
    textAlign: 'center',
    height: 200,
    textAlignVertical: 'top',
  },
  tagsWrapper: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  tagsInputBox: {
    flexDirection: 'row',
    backgroundColor: '#333',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 15,
    alignItems: 'center',
  },
  tagInput: {
    color: '#FFF',
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
  },
  charCount: {
    color: '#666',
    textAlign: 'right',
    marginTop: 10,
    fontSize: 12,
  },
  bottomToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    backgroundColor: '#1A1A1A',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  toolbarItem: {
    alignItems: 'center',
  },
  toolbarLabel: {
    color: '#FFD700',
    fontSize: 10,
    marginTop: 5,
    fontWeight: '600',
  },
});

export default CreateShortScreen;