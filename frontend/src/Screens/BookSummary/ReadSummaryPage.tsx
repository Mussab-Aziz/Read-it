import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Share2 } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SummaryPage {
  id: string;
  pageNumber: number;
  title: string;
  content: string;
}

interface SummaryViewerProps {
  navigation?: any;
  onBack?: () => void;
  onShare?: () => void;
  bookTitle?: string;
  pages?: SummaryPage[];
}

const SummaryViewer: React.FC<SummaryViewerProps> = ({
  navigation,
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
  const handleBack = onBack ?? (() => navigation?.goBack?.());
  const handleShare = onShare ?? (() => {});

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
        <Header
          title="Summary"
          onBack={handleBack}
          rightAction={
            <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
              <Share2 size={moderateScale(24)} color={colors.text.primary} />
            </TouchableOpacity>
          }
          style={styles.customHeader}
        />
        <Text style={styles.bookTitle}>{bookTitle}</Text>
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

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    header: {
      paddingHorizontal: spacing.lg,
    },
    customHeader: {
      paddingHorizontal: 0,
    },
    bookTitle: {
      color: colors.primary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.bold,
      fontFamily: fontFamily.montserrat,
      textAlign: 'center',
      marginTop: spacing.xs,
    },
    shareButton: {
      padding: spacing.xs,
    },
    contentContainer: {
      flex: 1,
      marginTop: spacing.xl,
    },
    flatListContent: {
      paddingHorizontal: spacing.lg,
    },
    pageContainer: {
      marginRight: spacing.xl,
    },
    contentCard: {
      backgroundColor: '#4A4545',
      borderRadius: borderRadius['2xl'],
      padding: moderateScale(24),
      minHeight: moderateScale(isSmall ? 400 : 480),
      maxHeight: moderateScale(isSmall ? 500 : 580),
    },
    pageTitle: {
      color: colors.primary,
      fontSize: moderateScale(fontSize['3xl']),
      fontWeight: fontWeight.bold,
      fontFamily: fontFamily.montserrat,
      marginBottom: spacing.xl,
    },
    contentScroll: {
      flex: 1,
    },
    contentText: {
      color: colors.text.primary,
      fontSize: moderateScale(fontSize.lg),
      fontWeight: fontWeight.regular,
      lineHeight: moderateScale(26),
    },
    bottomSection: {
      alignItems: 'center',
      paddingVertical: spacing.xl,
      paddingBottom: moderateScale(24),
    },
    pageIndicators: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    dot: {
      width: moderateScale(10),
      height: moderateScale(10),
      borderRadius: borderRadius.full,
      backgroundColor: '#757575',
    },
    activeDot: {
      backgroundColor: colors.primary,
      width: moderateScale(14),
      height: moderateScale(10),
      borderRadius: borderRadius.md,
    },
    pageCounter: {
      color: colors.text.tertiary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.regular,
      marginBottom: spacing.sm,
    },
    swipeText: {
      color: '#757575',
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.regular,
    },
  });
};

export default SummaryViewer;