import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

interface BookReaderProps {
  onBack: () => void;
  onMenu: () => void;
  onSettings: () => void;
  onTakeNotes: () => void;
  chapterTitle?: string;
  currentPage?: number;
  totalPages?: number;
}

const CONTENT_PARAGRAPHS = [
  'The Way of Strategy is the Way of nature. When you appreciate the power of nature, knowing the rhythm of any situation, you will be able to hit the enemy naturally and strike effectively.',
  'All things entail rising and falling timing. You must be able to discern this. In strategy, there are various timing considerations. From the outset you must know the applicable timing and the inapplicable timing, and from among the large and small things and the fast and slow timings find the relevant timing, first seeing the distance timing and the background timing. This is the main thing in strategy.',
  'You win in battles with the timing in the Void born of the timing of cunning by knowing the enemies\' timing, and thus using a timing which the enemy does not expect.',
  'All the five books are chiefly concerned with timing. You must train sufficiently to appreciate this.',
  'If you practice day and night in the strategy of the School of Two Swords in One, your spirit will naturally broaden. Thus is the Way of strategy large-scale, and strategy on a small scale. This is the virtue of strategy.',
  'In my strategy, the training for killing enemies is by way of many contests, fighting for survival, discovering the meaning of life and death, learning the Way of the sword, judging the strength of attacks and understanding the Way of the edge and ridge of the sword.',
  'There is no distinction between the "striking" sword and the "cutting" sword. When you strike the enemy, the spirit is the same.',
];

const HIGHLIGHTED_PARAGRAPHS = [
  'It is especially important to know the background timing, otherwise your strategy will become uncertain.',
  'You win in battles with the timing in the Void born of the timing of cunning by knowing the enemies\' timing, and thus using a timing which the enemy does not expect.',
  'All the five books are chiefly concerned with timing. You must train sufficiently to appreciate this.',
];

const SLIDER_MIN_FONT = 12;
const SLIDER_MAX_FONT = 22;

const BookReader: React.FC<BookReaderProps> = ({
  onBack,
  onMenu,
  onSettings,
  onTakeNotes,
  chapterTitle = 'Chapter 1: SlowStart',
  currentPage = 3,
  totalPages = 1000,
}) => {
  const { width } = useWindowDimensions();
  const isSmall = width < 380;
  const styles = getResponsiveStyles(width);

  const [fontSize, setFontSize] = useState(14);
  const sliderRef = useRef<View>(null);
  const sliderWidthRef = useRef(0);

  const sliderPercent = Math.round(
    ((fontSize - SLIDER_MIN_FONT) / (SLIDER_MAX_FONT - SLIDER_MIN_FONT)) * 100,
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e: GestureResponderEvent) => {
        updateFontFromX(e.nativeEvent.locationX);
      },
      onPanResponderMove: (e: GestureResponderEvent) => {
        updateFontFromX(e.nativeEvent.locationX);
      },
    }),
  ).current;

  const updateFontFromX = (x: number) => {
    const trackWidth = sliderWidthRef.current;
    if (!trackWidth) return;
    const ratio = Math.min(Math.max(x / trackWidth, 0), 1);
    const newSize = Math.round(
      SLIDER_MIN_FONT + ratio * (SLIDER_MAX_FONT - SLIDER_MIN_FONT),
    );
    setFontSize(newSize);
  };

  const thumbPosition =
    ((fontSize - SLIDER_MIN_FONT) / (SLIDER_MAX_FONT - SLIDER_MIN_FONT)) *
    (sliderWidthRef.current || 1);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.headerBtn}>
          <Ionicons
            name="chevron-back"
            size={isSmall ? 22 : 26}
            color="#C8900A"
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerChapter} numberOfLines={1}>
            {chapterTitle}
          </Text>
          <Ionicons
            name="settings-outline"
            size={isSmall ? 14 : 16}
            color="#C8900A"
            style={{ marginLeft: 6 }}
          />
        </View>

        <TouchableOpacity onPress={onMenu} style={styles.headerBtn}>
          <Ionicons
            name="menu"
            size={isSmall ? 22 : 26}
            color="#1A1A1A"
          />
        </TouchableOpacity>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Chapter Title */}
        <Text style={[styles.chapterTitle, { fontSize: isSmall ? 26 : 30 }]}>
          {chapterTitle}
        </Text>

        {/* First two paragraphs (normal) */}
        {CONTENT_PARAGRAPHS.slice(0, 2).map((para, i) => (
          <Text key={`pre-${i}`} style={[styles.bodyText, { fontSize }]}>
            {para}
          </Text>
        ))}

        {/* Highlighted Section with "Take Notes" badge */}
        <View style={styles.highlightedBlock}>
          <View style={styles.highlightBorder} />
          <View style={styles.highlightContent}>
            <TouchableOpacity
              style={styles.takeNotesBtn}
              onPress={onTakeNotes}
              activeOpacity={0.8}
            >
              <Text style={styles.takeNotesTxt}>Take Notes</Text>
            </TouchableOpacity>
            {HIGHLIGHTED_PARAGRAPHS.map((para, i) => (
              <Text key={`hi-${i}`} style={[styles.highlightedText, { fontSize }]}>
                {para}
              </Text>
            ))}
          </View>
        </View>

        {/* Remaining paragraphs */}
        {CONTENT_PARAGRAPHS.slice(4).map((para, i) => (
          <Text key={`post-${i}`} style={[styles.bodyText, { fontSize }]}>
            {para}
          </Text>
        ))}

        {/* Page Counter */}
        <View style={styles.pageCounter}>
          <Text style={styles.pageCounterText}>
            · Page {currentPage} of {totalPages} ·
          </Text>
        </View>
      </ScrollView>

      {/* Bottom — Font Size Slider */}
      <View style={styles.sliderSection}>
        <Text style={styles.sliderLabel}>{sliderPercent}%</Text>

        <View
          style={styles.sliderTrack}
          ref={sliderRef}
          onLayout={(e) => {
            sliderWidthRef.current = e.nativeEvent.layout.width;
          }}
          {...panResponder.panHandlers}
        >
          <View
            style={[
              styles.sliderFill,
              {
                width: `${sliderPercent}%`,
              },
            ]}
          />
          <View
            style={[
              styles.sliderThumb,
              {
                left: `${sliderPercent}%`,
              },
            ]}
          />
        </View>

        <Text style={styles.sliderLabel}>100%</Text>
      </View>

      <Text style={styles.increaseText}>Increase Text Size</Text>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F5EDD8',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 12,
    },
    headerBtn: {
      padding: 4,
      width: isSmall ? 34 : 38,
    },
    headerCenter: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerChapter: {
      color: '#C8900A',
      fontSize: isSmall ? 14 : 15,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: isSmall ? 16 : 20,
      paddingTop: isSmall ? 4 : 8,
      paddingBottom: isSmall ? 20 : 24,
    },
    chapterTitle: {
      color: '#C8900A',
      fontWeight: '800',
      fontFamily: 'Montserrat',
      marginBottom: isSmall ? 16 : 20,
      lineHeight: isSmall ? 34 : 40,
    },
    bodyText: {
      color: '#1A1A1A',
      fontWeight: '700',
      fontFamily: 'Inter',
      lineHeight: isSmall ? 22 : 24,
      marginBottom: isSmall ? 14 : 18,
    },
    highlightedBlock: {
      flexDirection: 'row',
      marginBottom: isSmall ? 14 : 18,
      backgroundColor: '#EDE4C8',
      borderRadius: 4,
      overflow: 'visible',
    },
    highlightBorder: {
      width: 3,
      backgroundColor: '#C8900A',
      borderTopLeftRadius: 4,
      borderBottomLeftRadius: 4,
    },
    highlightContent: {
      flex: 1,
      paddingHorizontal: isSmall ? 10 : 12,
      paddingTop: isSmall ? 10 : 12,
      paddingBottom: isSmall ? 10 : 12,
      position: 'relative',
    },
    takeNotesBtn: {
      position: 'absolute',
      top: -14,
      right: -12,
      backgroundColor: '#2A2825',
      borderRadius: 6,
      paddingHorizontal: isSmall ? 10 : 12,
      paddingVertical: isSmall ? 5 : 6,
      zIndex: 10,
    },
    takeNotesTxt: {
      color: '#F5EDD8',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
    highlightedText: {
      color: '#1A1A1A',
      fontWeight: '700',
      fontFamily: 'Inter',
      lineHeight: isSmall ? 21 : 23,
      marginBottom: isSmall ? 10 : 12,
    },
    pageCounter: {
      alignItems: 'center',
      paddingVertical: isSmall ? 16 : 20,
    },
    pageCounterText: {
      color: '#8A8070',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '500',
      fontFamily: 'Inter',
      letterSpacing: 0.5,
    },
    sliderSection: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 16 : 20,
      paddingTop: isSmall ? 10 : 12,
      gap: isSmall ? 10 : 12,
    },
    sliderLabel: {
      color: '#5A5040',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '600',
      fontFamily: 'Inter',
      width: isSmall ? 36 : 40,
      textAlign: 'center',
    },
    sliderTrack: {
      flex: 1,
      height: isSmall ? 6 : 7,
      backgroundColor: '#D5C9A8',
      borderRadius: 4,
      position: 'relative',
      justifyContent: 'center',
    },
    sliderFill: {
      height: '100%',
      backgroundColor: '#C8900A',
      borderRadius: 4,
    },
    sliderThumb: {
      position: 'absolute',
      width: isSmall ? 20 : 24,
      height: isSmall ? 20 : 24,
      borderRadius: isSmall ? 10 : 12,
      backgroundColor: '#FFF',
      borderWidth: 2,
      borderColor: '#D5C9A8',
      marginLeft: isSmall ? -10 : -12,
      top: isSmall ? -7 : -8.5,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
    },
    increaseText: {
      textAlign: 'center',
      color: '#8A8070',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '500',
      fontFamily: 'Inter',
      paddingTop: isSmall ? 4 : 6,
      paddingBottom: isSmall ? 12 : 16,
    },
  });
};

export default BookReader;
