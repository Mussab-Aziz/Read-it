import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Pencil, Trash2, Headphones } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../config/api';
import { audiobookService, Audiobook } from '../../services/audiobookService';

const MyAudiobooks = ({ navigation }: { navigation: any }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [audiobooks, setAudiobooks] = useState<Audiobook[]>([]);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 480;

  useEffect(() => {
    fetchMyAudiobooks();

    // Add focus listener to refresh when returning from edit screen
    const unsubscribe = navigation.addListener('focus', () => {
      fetchMyAudiobooks();
    });

    return unsubscribe;
  }, [navigation]);

  const fetchMyAudiobooks = async () => {
    try {
      setLoading(true);
      const audiobooks = await audiobookService.getUserAudiobooks(100, 0);
      setAudiobooks(audiobooks);
    } catch (error) {
      console.error('Fetch audiobooks error:', error);
      Alert.alert('Error', 'Failed to load your audiobooks');
    } finally {
      setLoading(false);
    }
  };

  const filteredAudiobooks = audiobooks.filter(
    (audiobook) =>
      audiobook.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDuration = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const handleDeleteAudiobook = async (audiobookId: string, title: string) => {
    Alert.alert(
      'Delete Audiobook',
      `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              if (!token) {
                Alert.alert('Error', 'Please login to delete audiobooks');
                return;
              }

              const response = await fetch(`${API_URL}/api/audiobooks/${audiobookId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              });

              const result = await response.json();

              if (response.ok && result.status === 'success') {
                Alert.alert('Success', `"${title}" deleted successfully`);
                // Refresh the list after deletion
                fetchMyAudiobooks();
              } else {
                Alert.alert('Error', result.message || 'Failed to delete audiobook');
              }
            } catch (error) {
              console.error('Delete audiobook error:', error);
              Alert.alert('Error', 'Failed to delete audiobook');
            }
          },
        },
      ]
    );
  };

  const renderAudiobookItem = ({ item }: { item: Audiobook }) => {
    const price = item.selling_price ? Number(item.selling_price) : 0;
    const displayPrice = item.pricing_type === 'free' 
      ? 'Free' 
      : `$${price.toFixed(2)}`;

    return (
      <View style={getResponsiveStyles(width).bookCardContainer}>
        <View style={getResponsiveStyles(width).bookCardContent}>
          <View style={getResponsiveStyles(width).audiobookIconContainer}>
            <Headphones 
              size={isSmallScreen ? 32 : 40} 
              color="#F3BD55" 
              strokeWidth={2}
            />
          </View>

          <View style={getResponsiveStyles(width).bookInfoContainer}>
            <Text
              style={getResponsiveStyles(width).bookTitle}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            <Text style={getResponsiveStyles(width).bookAuthor}>
              {item.narrator_name || 'No narrator'}
            </Text>
            <Text style={getResponsiveStyles(width).bookDuration}>
              Duration: {formatDuration(item.duration_milliseconds)}
            </Text>
            <Text style={getResponsiveStyles(width).bookPrice}>
              {displayPrice}
            </Text>
            <View style={getResponsiveStyles(width).statusContainer}>
              <Text style={[
                getResponsiveStyles(width).statusBadge,
                item.is_published ? getResponsiveStyles(width).statusPublished : getResponsiveStyles(width).statusDraft
              ]}>
                {item.is_published ? '✓ Published' : '● Draft'}
              </Text>
            </View>
          </View>

          <View style={getResponsiveStyles(width).buttonsContainer}>
            <TouchableOpacity
              style={getResponsiveStyles(width).editButton}
              onPress={() => navigation.navigate('AddAudioBook', { audiobookId: item.audiobook_id })}
            >
              <Pencil
                size={isSmallScreen ? 16 : 18}
                color="#272828"
                strokeWidth={2}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={getResponsiveStyles(width).deleteButton}
              onPress={() => handleDeleteAudiobook(item.audiobook_id, item.title)}
            >
              <Trash2
                size={isSmallScreen ? 16 : 18}
                color="#E74C3C"
                strokeWidth={2}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={getResponsiveStyles(width).container}>
      <View style={getResponsiveStyles(width).header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft
            size={28}
            color="#FDFCF7"
            strokeWidth={2}
          />
        </TouchableOpacity>
        <Text style={getResponsiveStyles(width).headerTitle}>My Audiobooks</Text>
      </View>

      <View style={getResponsiveStyles(width).searchContainer}>
        <TextInput
          style={getResponsiveStyles(width).searchInput}
          placeholder="Search"
          placeholderTextColor="#000"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Search
          size={isSmallScreen ? 24 : 30}
          color="#000"
          strokeWidth={2}
          style={getResponsiveStyles(width).searchIcon}
        />
      </View>

      {loading ? (
        <View style={getResponsiveStyles(width).loadingContainer}>
          <ActivityIndicator size="large" color="#D9D9D9" />
          <Text style={getResponsiveStyles(width).loadingText}>Loading your audiobooks...</Text>
        </View>
      ) : filteredAudiobooks.length === 0 ? (
        <View style={getResponsiveStyles(width).emptyContainer}>
          <Headphones size={64} color="#D9D9D9" strokeWidth={1.5} />
          <Text style={getResponsiveStyles(width).emptyText}>
            {searchQuery ? 'No audiobooks found matching your search' : 'No audiobooks uploaded yet'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredAudiobooks}
          renderItem={renderAudiobookItem}
          keyExtractor={(item) => item.audiobook_id}
          scrollEnabled={true}
          contentContainerStyle={getResponsiveStyles(width).listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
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
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 12 : 16,
      gap: 8,
    },
    headerTitle: {
      color: '#D9D9D9',
      fontSize: isSmall ? 20 : 24,
      fontWeight: '700',
      letterSpacing: 0.72,
      flex: 1,
      textAlign: 'center',
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: isSmall ? 10 : 27,
      marginVertical: isSmall ? 12 : 16,
      paddingHorizontal: isSmall ? 12 : 16,
      borderRadius: 10,
      backgroundColor: '#F3BD55',
      borderWidth: 1,
      borderColor: '#272828',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    searchInput: {
      flex: 1,
      height: isSmall ? 48 : 58,
      fontSize: isSmall ? 18 : 24,
      fontWeight: '600',
      color: '#000',
    },
    searchIcon: {
      marginLeft: 8,
    },
    listContainer: {
      paddingHorizontal: isSmall ? 12 : 22,
      paddingVertical: isSmall ? 12 : 16,
      gap: isSmall ? 10 : 12,
      paddingBottom: 20,
    },
    bookCardContainer: {
      backgroundColor: '#272828',
      borderRadius: 5,
      padding: isSmall ? 8 : 10,
      marginBottom: 4,
    },
    bookCardContent: {
      flexDirection: 'row',
      gap: isSmall ? 10 : 12,
      alignItems: 'flex-start',
      backgroundColor: '#FDFCF7',
      borderRadius: 5,
      padding: isSmall ? 10 : 12,
      justifyContent: 'space-between',
    },
    audiobookIconContainer: {
      width: isSmall ? 55 : 67,
      height: isSmall ? 70 : 95,
      borderRadius: 4,
      backgroundColor: '#3A3A3A',
      justifyContent: 'center',
      alignItems: 'center',
    },
    bookInfoContainer: {
      flex: 1,
      justifyContent: 'space-between',
      paddingVertical: isSmall ? 2 : 4,
    },
    bookTitle: {
      color: '#000',
      fontSize: isSmall ? 16 : 20,
      fontWeight: '700',
      letterSpacing: 0.6,
      marginBottom: isSmall ? 4 : 6,
    },
    bookAuthor: {
      color: '#000',
      fontSize: isSmall ? 13 : 16,
      fontWeight: '700',
      letterSpacing: 0.48,
      marginBottom: isSmall ? 2 : 4,
    },
    bookDuration: {
      color: '#666',
      fontSize: isSmall ? 12 : 14,
      fontWeight: '500',
      marginBottom: isSmall ? 2 : 4,
    },
    bookPrice: {
      color: '#000',
      fontSize: isSmall ? 13 : 16,
      fontWeight: '700',
      letterSpacing: 0.48,
      marginBottom: isSmall ? 4 : 6,
    },
    statusContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    statusBadge: {
      fontSize: isSmall ? 11 : 12,
      fontWeight: '600',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    statusPublished: {
      backgroundColor: '#E8F5E9',
      color: '#2E7D32',
    },
    statusDraft: {
      backgroundColor: '#FFF3E0',
      color: '#E65100',
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: isSmall ? 6 : 8,
      alignItems: 'flex-start',
    },
    editButton: {
      width: isSmall ? 28 : 32,
      height: isSmall ? 28 : 32,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
    deleteButton: {
      width: isSmall ? 28 : 32,
      height: isSmall ? 28 : 32,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 16,
    },
    loadingText: {
      color: '#D9D9D9',
      fontSize: 16,
      fontWeight: '600',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 16,
      paddingHorizontal: 32,
    },
    emptyText: {
      color: '#D9D9D9',
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'center',
    },
  });
};

export default MyAudiobooks;
