import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, AlertCircle, Share2, Heart, MoreVertical } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function BookDetailsScreen() {
  const [activeTab, setActiveTab] = React.useState('about');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: 'https://api.builder.io/api/v1/image/assets/TEMP/9c01e4d6cd002f819491e2423ece2dc8f05544e4?width=750' }}
            style={styles.bookImage}
          />
          
          {/* Navigation Buttons */}
          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.iconButton}>
              <ArrowLeft size={28} color="#FDFCF7" strokeWidth={2} />
            </TouchableOpacity>
            
            <View style={styles.centerButtons}>
              <TouchableOpacity style={styles.iconButton}>
                <AlertCircle size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Share2 size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Heart size={24} color="#FDFCF7" strokeWidth={2} />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.iconButton}>
              <MoreVertical size={24} color="#FDFCF7" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Book Info */}
        <View style={styles.bookInfo}>
          <View style={styles.titleSection}>
            <View>
              <Text style={styles.bookTitle}>Rich Dad Poor Dad</Text>
              <Text style={styles.authorName}>Rehan Ahmed</Text>
            </View>
            <Text style={styles.priceTag}>Free</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'about' && styles.activeTab]}
            onPress={() => setActiveTab('about')}
          >
            <Text style={[styles.tabText, activeTab === 'about' && styles.activeTabText]}>
              About Book
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'owner' && styles.activeTab]}
            onPress={() => setActiveTab('owner')}
          >
            <Text style={[styles.tabText, activeTab === 'owner' && styles.activeTabText]}>
              Owner's Info
            </Text>
          </TouchableOpacity>
          
          {/* Tab Indicator */}
          <View
            style={[
              styles.tabIndicator,
              { left: activeTab === 'about' ? 0 : width / 2 },
            ]}
          />
        </View>

        {/* Tab Content */}
        {activeTab === 'about' && (
          <View style={styles.content}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Pages</Text>
              <Text style={styles.value}>210</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Publisher</Text>
              <Text style={styles.value}>Rehan</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Author</Text>
              <Text style={styles.value}>Rehan Ahmed</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Language</Text>
              <Text style={styles.value}>English</Text>
            </View>

            {/* Genre Tags */}
            <View style={styles.genreSection}>
              <Text style={styles.label}>Genre</Text>
              <View style={styles.genreTags}>
                <View style={styles.genreTag}>
                  <Text style={styles.genreText}>Business & Money</Text>
                </View>
                <View style={styles.genreTag}>
                  <Text style={styles.genreText}>Finance</Text>
                </View>
              </View>
            </View>

            {/* Description */}
            <View style={styles.descriptionSection}>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.descriptionText}>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Adipiscing
                malesuada sed imperdiet pharetra, quis et a. Purus sed purus sed proin
                ornare integer proin lectus. Ut in purus mi, cursus integer et massa.
                Posuere turpis nulla odio eget auctor nulla lorem.
              </Text>
            </View>
          </View>
        )}

        {activeTab === 'owner' && (
          <View style={styles.content}>
            <Text style={styles.placeholderText}>Owner Information</Text>
          </View>
        )}

        {/* CTA Button */}
        <TouchableOpacity style={styles.ctaButton}>
          <Text style={styles.ctaButtonText}>Get this Book</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    height: 360,
    position: 'relative',
    marginBottom: 20,
  },
  bookImage: {
    width: '100%',
    height: '100%',
  },
  headerButtons: {
    position: 'absolute',
    top: 16,
    left: 18,
    right: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  centerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(39, 40, 40, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookInfo: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  titleSection: {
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
  authorName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFF',
  },
  priceTag: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F3BD55',
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#272828',
    position: 'relative',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  activeTab: {},
  tabText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FFF',
  },
  activeTabText: {
    color: '#F3BD55',
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -3,
    width: width / 2,
    height: 3,
    backgroundColor: '#F3BD55',
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 19,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFF',
  },
  genreSection: {
    marginTop: 14,
    marginBottom: 40,
  },
  genreTags: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  genreTag: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: '#F3BD55',
    borderWidth: 1,
    borderColor: '#272828',
  },
  genreText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#272828',
  },
  descriptionSection: {
    marginBottom: 40,
  },
  descriptionText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#FFF',
    lineHeight: 19.2,
    marginTop: 12,
  },
  placeholderText: {
    fontSize: 16,
    color: '#FFF',
    textAlign: 'center',
  },
  ctaButton: {
    marginHorizontal: 27,
    marginBottom: 20,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F3BD55',
    alignItems: 'center',
  },
  ctaButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#272828',
  },
});

