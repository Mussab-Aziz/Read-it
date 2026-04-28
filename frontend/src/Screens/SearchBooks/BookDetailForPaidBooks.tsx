import React, { useState, useEffect, useRef } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, AlertCircle, Share2, Heart, MoreVertical, BookOpen, CheckCircle, Headphones } from 'lucide-react-native';
import ReportBookSheet from '../BookDisputes/ReportBookSheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../config/api';
import { getAuthorInfo } from '../../services/bookService';
import { audiobookService, Audiobook } from '../../services/audiobookService';

const { width } = Dimensions.get('window');

interface BookDetailsScreenProps {
  navigation?: any;
}

const BookDetailsScreen: React.FC<BookDetailsScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('about');
  const [reportSheetVisible, setReportSheetVisible] = useState(false);
  const [hasSummaries] = useState(true); // Mock data - in real app, fetch from backend
  const [audiobook, setAudiobook] = useState<Audiobook | null>(null);
  const [authorInfo, setAuthorInfo] = useState<{ publishedBooksCount: number } | null>(null);
  const mockAuthorId = '550e8400-e29b-41d4-a716-446655440000'; // Mock author ID for demo

  // Initialize Animated Value
  const indicatorPosition = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const toValue = activeTab === 'about' ? 0 : 1;

    Animated.timing(indicatorPosition, {
      toValue,
      duration: 300,
      // Use JS driver for maximum compatibility across RN versions/dev setups
      useNativeDriver: false,
    }).start();
  }, [activeTab, indicatorPosition]);

  useEffect(() => {
    // Fetch author info when component mounts
    fetchAuthorInfo();
    // Set mock audiobook for demo purposes
    setAudiobook({
      audiobook_id: 'mock-1',
      book_id: 'mock-book-1',
      uploader_id: 'mock-uploader',
      title: 'Rich Dad Poor Dad - Audiobook',
      narrator_name: 'Professional Narrator',
      file_url: '',
      file_size_mb: 250,
      file_format: 'mp3',
      duration_milliseconds: 36000000,
      duration_seconds: 36000,
      pricing_type: 'free',
      selling_price: 0,
      platform_fee: 0,
      is_published: true,
      is_available: true,
      view_count: 1250,
      download_count: 450,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }, []);

  const fetchAuthorInfo = async () => {
    try {
      const info = await getAuthorInfo(mockAuthorId);
      setAuthorInfo(info);
    } catch (error) {
      console.error('Error fetching author info:', error);
      setAuthorInfo(null);
    }
  };

  // FIX: Interpolate to pixel values for translateX based on screen width
  // Since there are 2 tabs, the distance to travel is half the screen width
  const translateX = indicatorPosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width / 2], 
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Book Image Section */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: 'https://api.builder.io/api/v1/image/assets/TEMP/3ffca1a961a99f3851a3d3e6a457d17d1fb528bc?width=750' }}
            style={styles.bookImage}
          />

          {/* Navigation Buttons Overlay */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.iconButton} onPress={() => navigation?.goBack()}>
              <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
            </TouchableOpacity>

            <View style={styles.rightButtons}>
              <TouchableOpacity style={styles.iconButton} onPress={() => setReportSheetVisible(true)}>
                <AlertCircle size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Share2 size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Heart size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Book Title & Price */}
        <View style={styles.headerSection}>
          <View style={styles.titlePrice}>
            <View>
              <Text style={styles.bookTitle}>Rich Dad Poor Dad</Text>
              <Text style={styles.author}>Rehan Ahmed</Text>
            </View>
            <Text style={styles.price}>$10</Text>
          </View>
        </View>

        {/* Summary Indicator */}
        {hasSummaries ? (
          <TouchableOpacity 
            style={styles.summaryIndicator}
            onPress={() => navigation.navigate('ReadSummaryPage', { 
              summaryId: 'summary-1'
            })}
          >
            <View style={styles.summaryContent}>
              <CheckCircle size={20} color="#4CAF50" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>Free Summary Available</Text>
                <Text style={styles.summarySubtitle}>
                  1 summary • Tap to read
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.summaryIndicatorEmpty}>
            <View style={styles.summaryContent}>
              <BookOpen size={20} color="#9E9E9E" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>No Summary Available</Text>
                <Text style={styles.summarySubtitle}>
                  No preview summaries for this book yet
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Audiobook Indicator */}
        {audiobook ? (
          <View 
            style={[styles.summaryIndicator, styles.audiobookIndicator]}
          >
            <View style={styles.summaryContent}>
              <Headphones size={20} color="#FF9800" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>
                  {audiobook.pricing_type === 'free' ? 'Free Audiobook Available' : 'Paid Audiobook Available'}
                </Text>
                <Text style={styles.summarySubtitle}>
                  {audiobook.pricing_type === 'paid' ? `$${audiobook.selling_price}` : 'Included with book'} • Tap to listen
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={[styles.summaryIndicatorEmpty, styles.audiobookIndicatorEmpty]}>
            <View style={styles.summaryContent}>
              <Headphones size={20} color="#9E9E9E" strokeWidth={2} />
              <View style={styles.summaryText}>
                <Text style={styles.summaryTitle}>No Audiobook Available</Text>
                <Text style={styles.summarySubtitle}>
                  No audiobook for this book yet
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab('about')}
          >
            <Text style={[styles.tabText, activeTab === 'about' && styles.tabTextActive]}>
              About Book
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab('owner')}
          >
            <Text style={[styles.tabText, activeTab === 'owner' && styles.tabTextActive]}>
              Owner's Info
            </Text>
          </TouchableOpacity>
        </View>

        {/* Animated Indicator */}
        <View style={styles.activeIndicatorContainer}>
          {/* FIX: Use transform: [{ translateX }] instead of left */}
          <Animated.View 
            style={[
              styles.activeIndicator, 
              { transform: [{ translateX }] } 
            ]} 
          />
        </View>

        {/* Content Section */}
        {activeTab === 'about' ? (
          <View style={styles.contentSection}>
            <View style={styles.detailsContainer}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Pages</Text>
                <Text style={styles.detailValue}>210</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Publisher</Text>
                <Text style={styles.detailValue}>Rehan</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Author</Text>
                <Text style={styles.detailValue}>Rehan Ahmed</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Language</Text>
                <Text style={styles.detailValue}>English</Text>
              </View>
            </View>

            {/* Genre Tags */}
            <View style={styles.genreSection}>
              <Text style={styles.genreLabel}>Genre</Text>
              <View style={styles.genreTagsContainer}>
                <View style={styles.genreTag}>
                  <Text style={styles.genreTagText}>Business & Money</Text>
                </View>
                <View style={styles.genreTag}>
                  <Text style={styles.genreTagText}>Finance</Text>
                </View>
              </View>
            </View>

            {/* Description */}
            <View style={styles.descriptionSection}>
              <Text style={styles.descriptionLabel}>Description</Text>
              <Text style={styles.descriptionText}>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Adipiscing malesuada sed
                imperdiet pharetra, quis et a. Purus sed purus sed proin ornare integer proin
                lectus. Ut in purus mi, cursus integer et massa. Posuere turpis nulla odio eget
                auctor nulla lorem.
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.contentSection}>
            {authorInfo && authorInfo.userName ? (
              <View style={styles.ownerInfoCard}>
                <Text style={styles.ownerTitle}>Publisher Information</Text>
                
                <View style={styles.ownerDetailRow}>
                  <Text style={styles.ownerLabel}>Name</Text>
                  <Text style={styles.ownerValue}>{authorInfo.userName}</Text>
                </View>
                
                <View style={styles.ownerDetailRow}>
                  <Text style={styles.ownerLabel}>Books Published</Text>
                  <Text style={styles.ownerValue}>
                    {authorInfo.publishedBooksCount ?? 0}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.ownerInfoCard}>
                <Text style={styles.ownerNotFoundText}>Owner Information Not Found</Text>
              </View>
            )}
          </View>
        )}

        {/* Add to Cart Button */}
        <TouchableOpacity style={styles.addToCartButton}>
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
      <ReportBookSheet
        visible={reportSheetVisible}
        bookId="mock-book-id"
        bookTitle="Rich Dad Poor Dad"
        onClose={() => setReportSheetVisible(false)}
        onSuccess={() => setReportSheetVisible(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  imageContainer: {
    position: 'relative',
    width: width,
    height: 344,
    backgroundColor: '#2A2A2A',
  },
  bookImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  buttonRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(39, 40, 40, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightButtons: {
    flexDirection: 'row',
  },
  headerSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#272828',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.2)',
  },
  titlePrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 4,
  },
  author: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFF',
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F3BD55',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#272828',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  tabTextActive: {
    color: '#F3BD55',
  },
  activeIndicatorContainer: {
    height: 3,
    backgroundColor: '#272828',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.2)',
    marginBottom: 0,
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    height: 3,
    width: '50%',
    backgroundColor: '#F3BD55',
  },
  contentSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  detailsContainer: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
  },
  genreSection: {
    marginBottom: 20,
  },
  genreLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
    marginBottom: 12,
  },
  genreTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  genreTag: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 50,
    backgroundColor: '#F3BD55',
    borderWidth: 1,
    borderColor: '#272828',
  },
  genreTagText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#272828',
  },
  descriptionSection: {
    marginBottom: 20,
  },
  descriptionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FFF',
    lineHeight: 24,
  },
  ownerInfo: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 12,
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
  },
  addToCartButton: {
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 14,
    backgroundColor: '#F3BD55',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#272828',
  },
  summaryIndicator: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#2A5F2A',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  summaryIndicatorEmpty: {
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#424242',
    borderWidth: 1,
    borderColor: '#616161',
  },
  audiobookIndicator: {
    backgroundColor: '#E8F5E9',
    borderColor: '#FF9800',
  },
  audiobookIndicatorEmpty: {
    backgroundColor: '#424242',
    borderColor: '#616161',
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryText: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 2,
  },
  summarySubtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: '#B0BEC5',
  },
  ownerInfoCard: {
    backgroundColor: '#272828',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  ownerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 20,
  },
  ownerDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  ownerLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#B0BEC5',
  },
  ownerValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  ownerNotFoundText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#B0BEC5',
    textAlign: 'center',
    paddingVertical: 20,
  },
});

export default BookDetailsScreen;