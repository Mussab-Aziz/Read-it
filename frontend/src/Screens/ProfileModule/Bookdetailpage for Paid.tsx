import React, { useState, useEffect, useRef } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  // 💡 Import Animated for native animation
  Animated,
} from 'react-native';
// 💡 Corrected imports for React Native CLI
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import EvilIcons from 'react-native-vector-icons/EvilIcons';

const { width } = Dimensions.get('window');

interface BookDetailsScreenProps {
  navigation?: any;
}

const BookDetailsScreen: React.FC<BookDetailsScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('about');

  // 1. Initialize Animated Value (0 = 'about' tab, 1 = 'owner' tab)
  const indicatorPosition = useRef(new Animated.Value(0)).current; 

  // 2. Animate the position whenever activeTab changes
  useEffect(() => {
    const toValue = activeTab === 'about' ? 0 : 1;
    
    Animated.timing(indicatorPosition, {
      toValue,
      duration: 300, // Smooth transition over 300ms
      useNativeDriver: true, // Use native driver for performance
    }).start();
  }, [activeTab, indicatorPosition]);

  // 3. Interpolate the animated value into the 'left' style property
  const animatedLeft = indicatorPosition.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '50%'], // Move from 0% (left) to 50% (right)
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
              <MaterialCommunityIcons name="chevron-left" size={24} color="#FFF" />
            </TouchableOpacity>

            <View style={styles.rightButtons}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="alert-circle" size={24} color="#FFF" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.iconButton}>
                <EvilIcons name="share-apple" size={28} color="#FFF" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.iconButton}>
                <MaterialCommunityIcons name="heart" size={24} color="#FFF" />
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
            {/* 4. Use Animated.View and apply the animated style */}
             <Animated.View style={[styles.activeIndicator, { left: animatedLeft }]} />
        </View>

        {/* Content Section */}
        {activeTab === 'about' ? (
          <View style={styles.contentSection}>
            {/* Book Details Grid */}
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
            <Text style={styles.ownerInfo}>Owner's Information</Text>
            <Text style={styles.placeholderText}>Information coming soon...</Text>
          </View>
        )}

        {/* Add to Cart Button */}
        <TouchableOpacity style={styles.addToCartButton}>
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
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
    gap: 12,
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
    // We removed the main borderBottomWidth here and moved it to activeIndicatorContainer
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
    borderBottomWidth: 1, // Retained for visual separation
    borderBottomColor: 'rgba(0, 0, 0, 0.2)',
    marginBottom: 0, // Ensure no space between this and content
  },
  activeIndicator: {
    position: 'absolute',
    height: 3,
    width: '50%',
    backgroundColor: '#F3BD55',
    // ❌ Removed 'transition' property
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
    gap: 8,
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
});

export default BookDetailsScreen;