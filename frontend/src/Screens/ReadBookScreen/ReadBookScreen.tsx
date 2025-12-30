import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform
  // FIXED: Removed 'Slider' import to prevent the error
} from 'react-native';
import { 
  ChevronLeft, 
  Bookmark, 
  List, 
  Type, 
  Sun, 
  Share2
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function BookReaderScreen() {
  const [fontSize, setFontSize] = useState(18);
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  // Mock Book Content
  const bookTitle = "Beş Çember Kitabı";
  const chapterTitle = "Chapter 1: The Earth Scroll";
  
  const bookContent = `
    The Way of Strategy is the Way of nature. When you appreciate the power of nature, knowing the rhythm of any situation, you will be able to hit the enemy naturally and strike effectively.

    All things entail rising and falling timing. You must be able to discern this. In strategy, there are various timing considerations. From the outset, you must know the applicable timing and the inapplicable timing, and from among the large and small things and the fast and slow timings find the relevant timing, first seeing the distance timing and the background timing. This is the main thing in strategy.

    It is especially important to know the background timing, otherwise your strategy will become uncertain.

    You win in battles with the timing in the Void born of the timing of cunning by knowing the enemies' timing, and thus using a timing which the enemy does not expect.

    All the five books are chiefly concerned with timing. You must train sufficiently to appreciate this.

    If you practice day and night in the strategy of the School of Two Swords in One, your spirit will naturally broaden. Thus is the Way of strategy large-scale, and strategy on a small scale. This is the virtue of strategy.

    In my strategy, the training for killing enemies is by way of many contests, fighting for survival, discovering the meaning of life and death, learning the Way of the sword, judging the strength of attacks and understanding the Way of the edge and ridge of the sword.

    There is no distinction between the "striking" sword and the "cutting" sword. When you strike the enemy, the spirit is the same.
  `;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Top Navigation Bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ChevronLeft size={28} color="#FFF" />
        </TouchableOpacity>
        
        {/* Title Section */}
        <View style={styles.headerInfo}>
          <Text style={styles.bookTitle} numberOfLines={1}>{bookTitle}</Text>
          <Text style={styles.chapterTitleHeader} numberOfLines={1}>{chapterTitle}</Text>
        </View>

        {/* Header Icons */}
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton}>
            <Type size={24} color="#FFF" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.iconButton}>
            <Sun size={24} color="#FFF" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => setIsBookmarked(!isBookmarked)}
          >
            <Bookmark 
              size={24} 
              color={isBookmarked ? "#FDBA36" : "#FFF"} 
              fill={isBookmarked ? "#FDBA36" : "transparent"} 
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconButton}>
            <List size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Reading Area */}
      <ScrollView 
        style={styles.contentContainer}
        contentContainerStyle={styles.textWrapper}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.chapterHeading}>{chapterTitle}</Text>
        <Text style={[styles.bookText, { fontSize: fontSize, lineHeight: fontSize * 1.6 }]}>
          {bookContent}
        </Text>
        
        <View style={styles.pageEnd}>
          <Text style={styles.pageEndText}>•  Page 12 of 240  •</Text>
        </View>
        
        <View style={{height: 100}} /> 
      </ScrollView>

      {/* Bottom Footer */}
      <View style={styles.footer}>
        {/* Progress Slider (Custom Built with View, no external library needed) */}
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>5%</Text>
          <View style={styles.progressBarTrack}>
            <View style={styles.progressBarFill} />
            <View style={styles.progressBarThumb} />
          </View>
          <Text style={styles.progressText}>100%</Text>
        </View>

        {/* Share Button */}
        <TouchableOpacity style={styles.shareRow}>
           <Share2 size={20} color="#888" />
           <Text style={styles.shareText}>Share Quote</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#252525',
    zIndex: 10,
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerInfo: {
    flex: 1,
    alignItems: 'flex-start',
    marginRight: 8,
  },
  bookTitle: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.9,
  },
  chapterTitleHeader: {
    color: '#FDBA36', 
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    padding: 4,
  },
  
  // Content Styles
  contentContainer: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  textWrapper: {
    paddingHorizontal: 24,
    paddingTop: 30,
    paddingBottom: 40,
  },
  chapterHeading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FDBA36',
    marginBottom: 24,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    textAlign: 'center',
  },
  bookText: {
    color: '#E5E5E5',
    textAlign: 'justify',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  pageEnd: {
    marginTop: 40,
    alignItems: 'center',
    marginBottom: 20,
  },
  pageEndText: {
    color: '#666',
    fontSize: 12,
  },

  // Footer Styles
  footer: {
    backgroundColor: '#1F1F1F',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  progressText: {
    color: '#888',
    fontSize: 12,
    width: 35,
    textAlign: 'center',
  },
  progressBarTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#444',
    borderRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarFill: {
    width: '5%',
    height: '100%',
    backgroundColor: '#FDBA36',
    borderRadius: 2,
  },
  progressBarThumb: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FDBA36',
    marginLeft: -6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 2,
  },
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '500',
  },
});
