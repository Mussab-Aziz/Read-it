import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary } from 'react-native-image-picker';

// ============================================
// TYPES
// ============================================

interface Category {
  id: string;
  name: string;
  selected: boolean;
}

interface Tag {
  id: string;
  name: string;
  selected: boolean;
}

// ============================================
// ADD BOOK PAGE COMPONENT
// ============================================

interface AddBookPageProps {
  onBack?: () => void;
  onSubmit?: (bookData: any) => void;
  navigation?: any;
}

const AddBookPage: React.FC<AddBookPageProps> = ({ onBack, onSubmit, navigation }) => {
  const [bookTitle, setBookTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [description, setDescription] = useState('');
  const [pages, setPages] = useState('');
  const [publisher, setPublisher] = useState('');
  const [language, setLanguage] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [bookCover, setBookCover] = useState<string | null>(null);

  // Calculate platform fee as 20% of selling price
  const calculatePlatformFee = (price: string) => {
    const priceNum = parseFloat(price) || 0;
    return (priceNum * 0.2).toFixed(2);
  };
  
  const platformFee = calculatePlatformFee(sellingPrice);

  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Action', selected: false },
    { id: '2', name: 'Horror', selected: false },
    { id: '3', name: 'Sci-Fi', selected: false },
    { id: '4', name: 'Comedy', selected: false },
    { id: '5', name: 'Business & Finance', selected: true },
    { id: '6', name: 'Motivational', selected: false },
    { id: '7', name: 'Self-Help', selected: false },
  ]);

  const [tags, setTags] = useState<Tag[]>([
    { id: '1', name: 'Business & Finance', selected: true },
    { id: '2', name: 'Motivational', selected: false },
    { id: '3', name: 'Self-Help', selected: true },
    { id: '4', name: 'Money Making', selected: true },
  ]);

  const earnings = Math.max(0, (parseFloat(sellingPrice) || 0) - (parseFloat(platformFee) || 0));

  const handlePickCover = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      (response) => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          Alert.alert('Error', 'Failed to pick image');
        } else if (response.assets && response.assets[0]) {
          setBookCover(response.assets[0].uri || null);
        }
      }
    );
  };

  const toggleCategory = (id: string) => {
    setCategories(
      categories.map((cat) =>
        cat.id === id ? { ...cat, selected: !cat.selected } : cat
      )
    );
  };

  const toggleTag = (id: string) => {
    setTags(
      tags.map((tag) =>
        tag.id === id ? { ...tag, selected: !tag.selected } : tag
      )
    );
  };

  const handleSubmit = () => {
    const bookData = {
      title: bookTitle,
      author: authorName,
      description,
      pages: parseInt(pages),
      publisher,
      language,
      sellingPrice: parseFloat(sellingPrice),
      platformFee: parseFloat(platformFee),
      categories: categories.filter((c) => c.selected).map((c) => c.name),
      tags: tags.filter((t) => t.selected).map((t) => t.name),
    };

    if (onSubmit) {
      onSubmit(bookData);
    } else {
      Alert.alert('Success', 'Book submitted: ' + JSON.stringify(bookData));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header onBack={onBack} />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Book Cover Picker */}
        <TouchableOpacity style={styles.bookCoverPlaceholder} onPress={handlePickCover}>
          {bookCover ? (
            <Image source={{ uri: bookCover }} style={styles.bookCoverImage} />
          ) : (
            <>
              <Ionicons name="image" size={40} color="#888" />
              <Text style={styles.bookCoverText}>Tap to select Book Cover</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Book Information Section */}
        <View style={styles.formSection}>
          <FormField
            label="Book Title"
            value={bookTitle}
            onChangeText={setBookTitle}
          />
          <FormField
            label="Author Name"
            value={authorName}
            onChangeText={setAuthorName}
          />
          <FormField
            label="Pages"
            value={pages}
            onChangeText={setPages}
            keyboardType="numeric"
          />
          <FormField
            label="Publisher"
            value={publisher}
            onChangeText={setPublisher}
          />
          <FormField
            label="Language"
            value={language}
            onChangeText={setLanguage}
          />
        </View>

        {/* Description Field */}
        <View style={styles.formSection}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholderTextColor="#919191"
            textAlignVertical="top"
          />
          <Text style={styles.descriptionHint}>
            Urunun hikayesini anlat.{'\n'}Ipucu: Hikayesi anlatilan kitapar diger
            kitaplara gore 8 kat daha hizli satiliyor.
          </Text>
        </View>

        {/* Upload Manuscript Section */}
        <View style={styles.uploadSection}>
          <View style={styles.uploadHeader}>
            <Text style={styles.uploadTitle}>Upload Manuscript</Text>
            <Text style={styles.uploadSubtitle}>
              Supported file types: .epub, .html or .pdf
            </Text>
          </View>

          <View style={styles.uploadBox}>
            <Text style={styles.uploadIcon}>📁</Text>
            <Text style={styles.uploadText}>Select your file to start uploading</Text>
            <Text style={styles.uploadDivider}>OR</Text>
            <TouchableOpacity style={styles.browseButton}>
              <Text style={styles.browseButtonText}>Browse files</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.tagsGrid}>
            {categories.map((cat) => (
              <CategoryTag
                key={cat.id}
                name={cat.name}
                selected={cat.selected}
                onPress={() => toggleCategory(cat.id)}
              />
            ))}
          </View>
        </View>

        {/* Tags Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.tagsGrid}>
            {tags.map((tag) => (
              <TagBadge
                key={tag.id}
                name={tag.name}
                selected={tag.selected}
                onPress={() => toggleTag(tag.id)}
              />
            ))}
          </View>
        </View>

        {/* Pricing Section */}
        <View style={styles.formSection}>
          <View style={styles.priceRow}>
            <FormField
              label="Selling Price"
              value={sellingPrice}
              onChangeText={(text) => {
                setSellingPrice(text);
              }}
              keyboardType="decimal-pad"
              containerStyle={styles.priceField}
            />
            <FormField
              label="Platform fee (20%)"
              value={platformFee}
              onChangeText={() => {}} 
              keyboardType="decimal-pad"
              containerStyle={styles.priceField}
              editable={false}
            />
          </View>

          {/* Earnings Box */}
          <View style={styles.earningsBox}>
            <Text style={styles.earningsLabel}>Your earnings</Text>
            <Text style={styles.earningsAmount}>${earnings.toFixed(2)}</Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Bottom Navigation - Author (3 buttons) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation?.navigate('HomepageAuthor')}
        >
          <Ionicons name="home" size={28} color="#F3BD55" />
          <Text style={styles.navLabel}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="add-circle" size={28} color="#F3BD55" />
          <Text style={styles.navLabel}>Upload</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigation?.navigate('ProfilePageForAuthor')}
        >
          <Ionicons name="person-circle" size={28} color="#F3BD55" />
          <Text style={styles.navLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// ============================================
// HEADER COMPONENT
// ============================================

interface HeaderProps {
  onBack?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onBack }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backIcon}>‹</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Add Book</Text>
    </View>
  );
};

// ============================================
// FORM FIELD COMPONENT
// ============================================

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad' | 'email-address';
  containerStyle?: any;
  editable?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  containerStyle,
  editable = true,
}) => {
  return (
    <View style={containerStyle || styles.formField}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholderTextColor="#919191"
        editable={editable}
      />
    </View>
  );
};

// ============================================
// CATEGORY TAG COMPONENT
// ============================================

interface CategoryTagProps {
  name: string;
  selected: boolean;
  onPress: () => void;
}

const CategoryTag: React.FC<CategoryTagProps> = ({ name, selected, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.tag, selected && styles.tagSelected]}
      onPress={onPress}
    >
      {selected && <Text style={styles.checkmark}>✓</Text>}
      <Text style={[styles.tagText, selected && styles.tagTextSelected]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
};

// ============================================
// TAG BADGE COMPONENT
// ============================================

interface TagBadgeProps {
  name: string;
  selected: boolean;
  onPress: () => void;
}

const TagBadge: React.FC<TagBadgeProps> = ({ name, selected, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.tag, selected && styles.tagSelected]}
      onPress={onPress}
    >
      {selected && <Text style={styles.checkmark}>✓</Text>}
      <Text style={[styles.tagText, selected && styles.tagTextSelected]}>
        {name}
      </Text>
    </TouchableOpacity>
  );
};

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#3A3A3A',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    marginRight: 8,
    padding: 8,
  },
  backIcon: {
    fontSize: 28,
    color: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  bookCoverPlaceholder: {
    width: '100%',
    aspectRatio: 0.67,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  bookCoverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bookCoverText: {
    fontSize: 16,
    color: '#888',
    marginTop: 8,
  },
  formSection: {
    marginBottom: 24,
  },
  formField: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '400',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    backgroundColor: '#272828',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#FFFFFF',
  },
  descriptionInput: {
    borderWidth: 1,
    borderColor: '#919191',
    borderRadius: 4,
    backgroundColor: '#272828',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#919191',
    minHeight: 100,
  },
  descriptionHint: {
    fontSize: 12,
    color: '#919191',
    marginTop: 8,
    lineHeight: 18,
  },
  uploadSection: {
    marginBottom: 24,
  },
  uploadHeader: {
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#FFFFFF',
  },
  uploadBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#272828',
    borderRadius: 8,
    backgroundColor: '#272828',
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  uploadIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  uploadDivider: {
    fontSize: 12,
    fontWeight: '400',
    color: '#FFFFFF',
    marginVertical: 8,
  },
  browseButton: {
    borderWidth: 1,
    borderColor: '#1849D6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
  },
  browseButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1849D6',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 50,
    backgroundColor: '#E0E0E0',
    marginBottom: 8,
  },
  tagSelected: {
    backgroundColor: '#F3BD55',
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#272828',
    marginLeft: 4,
  },
  tagTextSelected: {
    color: '#272828',
  },
  checkmark: {
    fontSize: 16,
    color: '#3A3A3A',
    marginRight: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  priceField: {
    flex: 1,
  },
  earningsBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F3BD55',
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 16,
  },
  earningsLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#272828',
  },
  earningsAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#272828',
  },
  submitButton: {
    backgroundColor: '#F3BD55',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#3A3A3A',
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#3A3A3A',
    borderTopWidth: 1,
    borderTopColor: '#555',
    paddingVertical: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  navLabel: {
    color: '#F3BD55',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
});

export default AddBookPage;