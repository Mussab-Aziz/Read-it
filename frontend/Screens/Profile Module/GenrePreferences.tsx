import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
<<<<<<< Updated upstream:frontend/Screens/Profile Module/GenrePreferences.tsx
=======
import { SafeAreaView } from 'react-native-safe-area-context';
import authService from '../../services/authService';
import { NavigationProp } from '@react-navigation/native';
>>>>>>> Stashed changes:frontend/src/Screens/Login_Signup/GenrePreferences.tsx

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#EAF4F4',
  gray1: '#C4CCCC',
  gray2: '#888888',
  accentGreen: '#CDE7BE',
};

interface Genre {
  genre_id: number;
  name: string;
}

type RootStackParamList = {
  HomepageReader: undefined;
  HomepageAuthor: undefined;
};

type GenrePreferencesProps = {
  navigation: NavigationProp<RootStackParamList>;
};

// --- DEFINITIONS ---

interface GenreButtonProps {
  genre: Genre;
  isSelected: boolean;
  onToggle: (genreId: number) => void;
  key?: string | number; 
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
      <Text style={[isSelected ? styles.checkmark : styles.plusIcon]}>
        {isSelected ? '✓' : '+'}
      </Text>
    </TouchableOpacity>
  );
};

// --- MAIN APP ---

export default function GenrePreferences({ navigation }: GenrePreferencesProps) {
  const [selectedGenres, setSelectedGenres] = useState<Set<number>>(new Set());
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchGenres();
  }, []);

  const fetchGenres = async () => {
    try {
      const genres = await authService.getGenres();
      setGenres(genres);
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
      newSelected.delete(genreId);
    } else {
      newSelected.add(genreId);
    }
    setSelectedGenres(newSelected);
  };

  const canContinue = selectedGenres.size >= 3;

  const handleContinue = async () => {
    if (!canContinue) return;

    setSaving(true);
    try {
      const genreIds = Array.from(selectedGenres);
      const response = await authService.saveGenrePreferences(genreIds);

      if (response.status === 'success') {
        console.log('✅ Genre preferences saved!');
        
        // Get user role from storage to navigate to correct homepage
        const user = await authService.getProfile();
        if (user && user.role) {
          if (user.role === 'author') {
            navigation.navigate('HomepageAuthor');
          } else {
            navigation.navigate('HomepageReader');
          }
        }
      }
    } catch (error: any) {
      console.error('Failed to save preferences:', error);
      Alert.alert('Error', 'Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading genres...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Select Genre</Text>

        <View style={styles.card}>
          <Text style={styles.description}>
            Select at least 3 types of books you enjoy reading.
          </Text>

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
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              (!canContinue || saving) && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!canContinue || saving}
          >
            {saving ? (
              <ActivityIndicator color={colors.bg} />
            ) : (
              <Text
                style={[
                  styles.continueText,
                  !canContinue && styles.continueTextDisabled,
                ]}
              >
                Continue
              </Text>
            )}
          </TouchableOpacity>
          <Text style={styles.instruction}>
            {selectedGenres.size < 3 
              ? `Select ${3 - selectedGenres.size} more genre${3 - selectedGenres.size > 1 ? 's' : ''} to continue`
              : `${selectedGenres.size} genres selected`}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: colors.white,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 30,
  },
  card: {
    backgroundColor: 'rgba(49, 51, 51, 0.5)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
  },
  description: {
    fontSize: 14,
    color: colors.white,
    marginBottom: 20,
    textAlign: 'center',
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 15,
  },
  genreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  genreButtonSelected: {
    backgroundColor: colors.primary,
  },
  genreButtonUnselected: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.gray2,
  },
  genreText: {
    fontSize: 14,
    fontWeight: '500',
  },
  genreTextSelected: {
    color: 'black',
  },
  genreTextUnselected: {
    color: colors.gray1,
  },
  checkmark: {
    fontSize: 20,
    color: 'black',
    fontWeight: 'bold',
  },
  plusIcon: {
    fontSize: 20,
    color: colors.gray1,
    fontWeight: 'bold',
  },
  buttonContainer: {
    gap: 12,
  },
  continueButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
  continueTextDisabled: {
    color: 'rgba(0, 0, 0, 0.5)',
  },
  instruction: {
    fontSize: 12,
    color: colors.gray1,
    textAlign: 'center',
  },
});