import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Check, Plus } from 'lucide-react-native';
import authService from '../../../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#EAF4F4',
  gray1: '#C4CCCC',
  gray2: '#888888',
  accentGreen: '#CDE7BE',
  cardBg: '#2A2A2A',
};

interface Genre {
  genre_id: number;
  name: string;
}

interface GenreButtonProps {
  genre: Genre;
  isSelected: boolean;
  onToggle: (genreId: number) => void;
}

const GenreButton = ({ genre, isSelected, onToggle }: GenreButtonProps) => {
  return (
    <TouchableOpacity
      style={[
        styles.genreButton,
        isSelected ? styles.genreButtonSelected : styles.genreButtonUnselected,
      ]}
      onPress={() => onToggle(genre.genre_id)}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.genreText,
          isSelected ? styles.genreTextSelected : styles.genreTextUnselected,
        ]}
      >
        {genre.name}
      </Text>
      {isSelected ? (
        <Check size={18} color={colors.bg} strokeWidth={3} />
      ) : (
        <Plus size={18} color={colors.white} strokeWidth={2} />
      )}
    </TouchableOpacity>
  );
};

export default function GenrePreferencesEdit({ navigation }: { navigation: any }) {
  const [selectedGenres, setSelectedGenres] = useState<Set<number>>(new Set());
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadGenresAndPreferences();
  }, []);

  const loadGenresAndPreferences = async () => {
    try {
      // Fetch all genres
      const allGenres = await authService.getGenres();
      setGenres(allGenres);

      // Fetch user's current preferences
      const token = await AsyncStorage.getItem('token');
      if (token) {
        const response = await fetch(authService.API_ENDPOINTS.AUTH.GENRE_PREFERENCES, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();
        console.log('Genre preferences response:', data);
        
        if (data.status === 'success') {
          // Handle both array directly or data wrapper
          const genresData = Array.isArray(data.data) ? data.data : (data.data?.genres || []);
          if (genresData.length > 0) {
            const userGenreIds = genresData.map((g: any) => g.genre_id);
            setSelectedGenres(new Set(userGenreIds));
            console.log('Loaded user genre IDs:', userGenreIds);
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch genres:', error);
      Alert.alert('Error', 'Failed to load genres. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleGenre = (genreId: number) => {
    const newSelected = new Set(selectedGenres);
    if (newSelected.has(genreId)) {
      if (newSelected.size > 3) {
        newSelected.delete(genreId);
      } else {
        Alert.alert('Minimum Required', 'You must select at least 3 genres.');
        return;
      }
    } else {
      newSelected.add(genreId);
    }
    setSelectedGenres(newSelected);
  };

  const handleSave = async () => {
    if (selectedGenres.size < 3) {
      Alert.alert('Error', 'Please select at least 3 genres.');
      return;
    }

    setSaving(true);
    try {
      const genreIds = Array.from(selectedGenres);
      console.log('Saving genre preferences:', genreIds);
      const response = await authService.saveGenrePreferences(genreIds);
      console.log('Save response:', response);

      if (response && response.status === 'success') {
        Alert.alert(
          'Success', 
          'Genre preferences updated successfully!', 
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', response?.message || 'Failed to save preferences. Please try again.');
      }
    } catch (error: any) {
      console.error('Failed to save preferences:', error);
      Alert.alert('Error', error.message || 'Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading genres...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={28} color={colors.white} strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Genre Preferences</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Your Reading Preferences</Text>
          <Text style={styles.infoText}>
            {selectedGenres.size} genre{selectedGenres.size !== 1 ? 's' : ''} selected
          </Text>
          <Text style={styles.infoSubtext}>
            Select at least 3 genres to personalize your reading experience.
          </Text>
        </View>

        {/* Genre Grid */}
        <View style={styles.genreGrid}>
          {genres.map((genre) => (
            <GenreButton
              key={genre.genre_id}
              genre={genre}
              isSelected={selectedGenres.has(genre.genre_id)}
              onToggle={toggleGenre}
            />
          ))}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[
            styles.saveButton,
            (selectedGenres.size < 3 || saving) && styles.saveButtonDisabled,
          ]}
          onPress={handleSave}
          disabled={selectedGenres.size < 3 || saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.bg} />
          ) : (
            <Text style={styles.saveButtonText}>Save Preferences</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    letterSpacing: 0.5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.white,
    fontSize: 16,
    marginTop: 16,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  infoCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: 8,
  },
  infoSubtext: {
    fontSize: 14,
    color: colors.gray1,
    lineHeight: 20,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  genreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 2,
    minWidth: '45%',
    gap: 8,
  },
  genreButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  genreButtonUnselected: {
    backgroundColor: 'transparent',
    borderColor: colors.gray2,
  },
  genreText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  genreTextSelected: {
    color: colors.bg,
  },
  genreTextUnselected: {
    color: colors.white,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    backgroundColor: colors.gray2,
    opacity: 0.5,
  },
  saveButtonText: {
    color: colors.bg,
    fontSize: 16,
    fontWeight: '600',
  },
});
