import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  useWindowDimensions,
  Dimensions,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface SummaryPage {
  id: string;
  pageNumber: number;
  title: string;
  content: string;
}

interface SummaryViewerProps {
  onBack: () => void;
  onShare: () => void;
  bookTitle: string;
  pages: SummaryPage[];
}

const SummaryViewer: React.FC<SummaryViewerProps> = ({
  onBack,
  onShare,
  bookTitle = 'Lords Of the rings',
  pages = [
    {
      id: '1',
      pageNumber: 1,
      title: 'Introduction',
      content:
        'The Book of Five Rings (Go Rin No Sho) is a text on Kenjutsu and the martial arts in general, written by the Japanese swordsman Miyamoto Musashi around 1645. The five "books" refer to the idea that there are different elements of battle, just as there are different physical elements in life, as described by Buddhism, Shinto, and other Eastern religions. The five books below are Musashi\'s descriptions of the exact methods or techniques which are described by such elements.',
    },
    {
      id: '2',
      pageNumber: 2,
      title: 'The Ground Book',
      content: 'The Ground Book discusses the fundamental principles of strategy and technique.',
    },
    {
      id: '3',
      pageNumber: 3,
      title: 'The Water Book',
      content: 'The Water Book explores fluidity in combat and adaptability.',
    },
    {
      id: '4',
      pageNumber: 4,
      title: 'The Fire Book',
      content: 'The Fire Book focuses on combat tactics and engagement.',
    },
    {
      id: '5',
      pageNumber: 5,
      title: 'The Wind Book',
      content: 'The Wind Book examines other schools of martial arts.',
    },
    {
      id: '6',
      pageNumber: 6,
      title: 'The Void Book',
      content: 'The Void Book discusses the spiritual aspects of martial arts.',
    },
  ],
}) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);

  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const pageWidth = width - (isSmallScreen ? 32 : 40);
    const index = Math.round(offsetX / pageWidth);
    setCurrentPageIndex(index);
  };

  const renderPageIndicators = () => {
    return (
      <View style={styles.pageIndicators}>
        {pages.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              index === currentPageIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>
    );
  };

  const renderPage = ({ item }: { item: SummaryPage }) => (
    <View style={[styles.pageContainer, { width: width - (isSmallScreen ? 32 : 40) }]}>
      <View style={styles.contentCard}>
        <Text style={styles.pageTitle}>{item.title}</Text>
        <ScrollView
          style={styles.contentScroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.contentText}>{item.content}</Text>
        </ScrollView>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons
            name="chevron-back"
            size={isSmallScreen ? 22 : 24}
            color="#FFF"
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Summary</Text>
          <Text style={styles.bookTitle}>{bookTitle}</Text>
        </View>

        <TouchableOpacity onPress={onShare} style={styles.shareButton}>
          <Ionicons
            name="share-social"
            size={isSmallScreen ? 22 : 24}
            color="#FFF"
          />
        </TouchableOpacity>
      </View>

      {/* Content Pages */}
      <View style={styles.contentContainer}>
        <FlatList
          ref={flatListRef}
          data={pages}
          renderItem={renderPage}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          snapToInterval={width - (isSmallScreen ? 32 : 40)}
          decelerationRate="fast"
          contentContainerStyle={styles.flatListContent}
        />
      </View>

      {/* Bottom Pagination */}
      <View style={styles.bottomSection}>
        {renderPageIndicators()}
        <Text style={styles.pageCounter}>
          Page {currentPageIndex + 1} to {pages.length}
        </Text>
        <Text style={styles.swipeText}>Swipe to read</Text>
      </View>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;
  const isMedium = width >= 380 && width < 480;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#3A3A3A',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
      paddingTop: isSmall ? 12 : 16,
    },
    backButton: {
      padding: 4,
      width: isSmall ? 32 : 36,
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '400',
      fontFamily: 'Inter',
      marginBottom: 2,
    },
    bookTitle: {
      color: '#F3BD55',
      fontSize: isSmall ? 13 : 15,
      fontWeight: '700',
      fontFamily: 'Montserrat',
    },
    shareButton: {
      padding: 4,
      width: isSmall ? 32 : 36,
      alignItems: 'flex-end',
    },
    contentContainer: {
      flex: 1,
      marginTop: isSmall ? 16 : 20,
    },
    flatListContent: {
      paddingHorizontal: isSmall ? 16 : 20,
    },
    pageContainer: {
      marginRight: isSmall ? 16 : 20,
    },
    contentCard: {
      backgroundColor: '#4A4545',
      borderRadius: 20,
      padding: isSmall ? 20 : 24,
      minHeight: isSmall ? 400 : 480,
      maxHeight: isSmall ? 500 : 580,
    },
    pageTitle: {
      color: '#F3BD55',
      fontSize: isSmall ? 22 : 26,
      fontWeight: '700',
      fontFamily: 'Montserrat',
      marginBottom: isSmall ? 16 : 20,
    },
    contentScroll: {
      flex: 1,
    },
    contentText: {
      color: '#FFF',
      fontSize: isSmall ? 14 : 16,
      fontWeight: '400',
      fontFamily: 'Inter',
      lineHeight: isSmall ? 22 : 26,
    },
    bottomSection: {
      alignItems: 'center',
      paddingVertical: isSmall ? 16 : 20,
      paddingBottom: isSmall ? 20 : 24,
    },
    pageIndicators: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: isSmall ? 8 : 10,
      marginBottom: isSmall ? 10 : 12,
    },
    dot: {
      width: isSmall ? 8 : 10,
      height: isSmall ? 8 : 10,
      borderRadius: isSmall ? 4 : 5,
      backgroundColor: '#757575',
    },
    activeDot: {
      backgroundColor: '#F3BD55',
      width: isSmall ? 12 : 14,
      height: isSmall ? 8 : 10,
      borderRadius: isSmall ? 6 : 7,
    },
    pageCounter: {
      color: '#9E9E9E',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '400',
      fontFamily: 'Inter',
      marginBottom: 6,
    },
    swipeText: {
      color: '#757575',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '400',
      fontFamily: 'Inter',
    },
  });
};

export default SummaryViewer;
