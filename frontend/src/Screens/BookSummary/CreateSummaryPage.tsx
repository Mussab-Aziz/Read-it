import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface CreateSummaryProps {
  onBack: () => void;
  onPublish: (pageTitle: string, summaryContent: string) => void;
  selectedBook?: {
    title: string;
    id: string;
  };
  onSelectBook?: () => void;
}

const CreateSummary: React.FC<CreateSummaryProps> = ({
  onBack,
  onPublish,
  selectedBook = { title: 'Lords Of the rings', id: '1' },
  onSelectBook,
}) => {
  const [pageTitle, setPageTitle] = useState('');
  const [summaryContent, setSummaryContent] = useState('');
  const { width } = useWindowDimensions();

  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 480;

  const handlePublish = () => {
    if (pageTitle.trim() && summaryContent.trim()) {
      onPublish(pageTitle, summaryContent);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons
              name="chevron-back"
              size={isSmallScreen ? 20 : 24}
              color="#FFF"
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Create Summary</Text>

          <TouchableOpacity
            style={styles.publishButton}
            onPress={handlePublish}
          >
            <Text style={styles.publishButtonText}>Publish</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Book Tag Section */}
          <View style={styles.bookTagSection}>
            <TouchableOpacity
              style={styles.bookTag}
              onPress={onSelectBook}
            >
              <Ionicons
                name="book-outline"
                size={isSmallScreen ? 20 : 26}
                color="#F3BD55"
              />
              <Text style={styles.bookTagText}>{selectedBook.title}</Text>
            </TouchableOpacity>

            <Text style={styles.bookTagLabel}>
              Tag the book this summary belongs to
            </Text>
          </View>

          {/* Summary Input Card */}
          <View style={styles.summaryCard}>
            <Text style={styles.pageLabel}>PAGE 1</Text>

            <TextInput
              style={styles.pageTitleInput}
              placeholder="Page Title (e.g Introduction)"
              placeholderTextColor="#655E5E"
              value={pageTitle}
              onChangeText={setPageTitle}
              returnKeyType="next"
            />

            <View style={styles.divider} />

            <TextInput
              style={styles.summaryInput}
              placeholder="Start writing your summary here...."
              placeholderTextColor="#615A5A"
              value={summaryContent}
              onChangeText={setSummaryContent}
              multiline
              textAlignVertical="top"
              returnKeyType="default"
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;
  const isMedium = width >= 380 && width < 480;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#302C2C',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
      height: isSmall ? 50 : 56,
    },
    backButton: {
      padding: 4,
      marginRight: 8,
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '400',
      flex: 1,
      textAlign: 'center',
      fontFamily: 'Inter',
    },
    publishButton: {
      backgroundColor: '#F3BD55',
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 6 : 8,
      borderRadius: 15,
      minWidth: isSmall ? 68 : 74,
      alignItems: 'center',
    },
    publishButtonText: {
      color: '#000',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    content: {
      flex: 1,
      paddingHorizontal: isSmall ? 16 : 20,
    },
    bookTagSection: {
      marginTop: isSmall ? 20 : 24,
      marginBottom: isSmall ? 16 : 20,
    },
    bookTag: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#474033',
      borderWidth: 1,
      borderColor: '#FFA800',
      borderRadius: 15,
      paddingHorizontal: isSmall ? 14 : 17,
      paddingVertical: isSmall ? 10 : 12,
      alignSelf: 'flex-start',
      gap: isSmall ? 8 : 10,
    },
    bookTagText: {
      color: '#F3BD55',
      fontSize: isSmall ? 13 : 15,
      fontWeight: '800',
      fontFamily: 'Montserrat',
    },
    bookTagLabel: {
      color: '#FFF',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '400',
      fontFamily: 'Inter',
      marginTop: 10,
    },
    summaryCard: {
      backgroundColor: '#343131',
      borderWidth: 1,
      borderColor: '#625454',
      borderRadius: 15,
      padding: isSmall ? 16 : 20,
      minHeight: isSmall ? 250 : 270,
    },
    pageLabel: {
      color: '#655E5E',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '700',
      fontFamily: 'Inter',
      marginBottom: 8,
    },
    pageTitleInput: {
      color: '#FFF',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '700',
      fontFamily: 'Inter',
      padding: 0,
      marginBottom: 12,
    },
    divider: {
      height: 1,
      backgroundColor: '#655E5E',
      marginBottom: 14,
    },
    summaryInput: {
      color: '#FFF',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '400',
      fontFamily: 'Inter',
      padding: 0,
      minHeight: isSmall ? 140 : 160,
    },
  });
};

export default CreateSummary;
