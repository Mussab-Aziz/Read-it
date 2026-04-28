import React, { useState, useRef, useEffect } from 'react';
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
  ActivityIndicator,
  Share,
} from 'react-native';
import { Share2 } from 'lucide-react-native';
import { colors, spacing, borderRadius, fontSize, fontWeight, fontFamily } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { Header } from '../../components';
import { SafeAreaView } from 'react-native-safe-area-context';
import summaryService, { SummaryData, SummaryPage } from '../../services/summaryService';

interface ReadSummaryProps {
  navigation?: any;
  route?: {
    params?: {
      summaryId?: string;
    };
  };
}

const SummaryViewer: React.FC<ReadSummaryProps> = ({ navigation, route }) => {
  const summaryId = route?.params?.summaryId;

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);

  const isSmallScreen = width < 380;
  const styles = getResponsiveStyles(width);

  useEffect(() => {
    if (summaryId) {
      fetchSummary(summaryId);
    } else {
      setLoading(false);
      setError('No summary selected.');
    }
  }, [summaryId]);

  const fetchSummary = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await summaryService.getSummaryById(id);
      setSummary(data);
    } catch (err: any) {
      console.error('Failed to load summary:', err?.message || err);
      setError(err?.message || 'Failed to load summary.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => navigation?.goBack?.();

  const handleShare = async () => {
    if (!summary) return;
    try {
      const shareLink = `read-it://summary/${summary.summary_id}`;
      const message = `Check out this summary of "${summary.book_title}" by ${summary.user_pen_name || summary.user_name}\n\n${shareLink}`;
      await Share.share({
        message,
      });
    } catch (_) {
      // user cancelled
    }
  };

  const pages = summary?.pages ?? [];

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const pageWidth = width - (isSmallScreen ? 32 : 40);
    const index = Math.round(offsetX / pageWidth);
    setCurrentPageIndex(index);
  };

  const renderPageIndicators = () => (
    <View style={styles.pageIndicators}>
      {pages.map((_, index) => (
        <View
          key={index}
          style={[styles.dot, index === currentPageIndex && styles.activeDot]}
        />
      ))}
    </View>
  );

  const renderPage = ({ item }: { item: SummaryPage }) => (
    <View style={[styles.pageContainer, { width: width - (isSmallScreen ? 32 : 40) }]}>
      <View style={styles.contentCard}>
        <Text style={styles.pageTitle}>{item.title}</Text>
        <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.contentText}>{item.content}</Text>
        </ScrollView>
      </View>
    </View>
  );

  // ─── Loading / Error states ──────────────────────────────────────────

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Header title="Summary" onBack={handleBack} style={styles.customHeader} />
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !summary) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Header title="Summary" onBack={handleBack} style={styles.customHeader} />
        </View>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error || 'Summary not found.'}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => summaryId && fetchSummary(summaryId)}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Main view ───────────────────────────────────────────────────────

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
        <Text style={styles.bookTitle}>{summary.book_title}</Text>
      </View>

      {/* Content Pages */}
      <View style={styles.contentContainer}>
        {pages.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.errorText}>This summary has no pages.</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={pages}
            renderItem={renderPage}
            keyExtractor={item => item.page_id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            snapToInterval={width - (isSmallScreen ? 32 : 40)}
            decelerationRate="fast"
            contentContainerStyle={styles.flatListContent}
          />
        )}
      </View>

      {/* Bottom Pagination */}
      {pages.length > 0 && (
        <View style={styles.bottomSection}>
          {renderPageIndicators()}
          <Text style={styles.pageCounter}>
            Page {currentPageIndex + 1} of {pages.length}
          </Text>
          {pages.length > 1 && <Text style={styles.swipeText}>Swipe to read</Text>}
        </View>
      )}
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
    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xl,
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
      backgroundColor: colors.background.card,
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
      backgroundColor: colors.text.muted,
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
      color: colors.text.muted,
      fontSize: moderateScale(fontSize.sm),
      fontWeight: fontWeight.regular,
    },
    errorText: {
      color: colors.text.tertiary,
      fontSize: moderateScale(fontSize.md),
      textAlign: 'center',
      marginBottom: spacing.md,
    },
    retryButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.lg,
    },
    retryText: {
      color: colors.background.primary,
      fontSize: moderateScale(fontSize.md),
      fontWeight: fontWeight.semiBold,
    },
  });
};

export default SummaryViewer;