import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#EAF4F4',
  gray1: '#C4CCCC',
  gray2: '#888888',
  accentGreen: '#CDE7BE',
};

interface Genre {
  id: string;
  name: string;
}

const genres: Genre[] = [
  { id: 'fiction', name: 'Fiction' },
  { id: 'novel', name: 'Novel' },
  { id: 'narrative', name: 'Narrative' },
  { id: 'historical-fiction', name: 'Historical Fiction' },
  { id: 'non-fiction', name: 'Non-fiction' },
  { id: 'mystery', name: 'Mystery' },
  { id: 'horror', name: 'Horror' },
  { id: 'children', name: "Children's Literature" },
  { id: 'thriller', name: 'Thriller' },
  { id: 'sci-fi', name: 'Sci-Fi' },
  { id: 'romantic', name: 'Romantic' },
  { id: 'history', name: 'History' },
  { id: 'poetry', name: 'Poetry' },
  { id: 'biography', name: 'Biography' },
  { id: 'crime', name: 'Crime' },
  { id: 'autobiography', name: 'Autobiography' },
  { id: 'cookbook', name: 'Cookbook' },
];

const extraGenres: Genre[] = [
  { id: 'philosophy', name: 'Philosophy' },
  { id: 'self-help', name: 'Self-Help' },
  { id: 'art', name: 'Art' },
  { id: 'travel', name: 'Travel' },
  { id: 'religion', name: 'Religion' },
  { id: 'science', name: 'Science' },
];

// --- DEFINITIONS ---

interface GenreButtonProps {
  genre: Genre;
  isSelected: boolean;
  onToggle: (genreId: string) => void;
  // FIX: Explicitly adding key here to satisfy your strict TypeScript config
  key?: string | number; 
}

const GenreButton = ({ genre, isSelected, onToggle }: GenreButtonProps) => {
  return (
    <TouchableOpacity
      style={[
        styles.genreButton,
        isSelected ? styles.genreButtonSelected : styles.genreButtonUnselected,
      ]}
      onPress={() => onToggle(genre.id)}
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

export default function App() {
  const [selectedGenres, setSelectedGenres] = useState<Set<string>>(
    new Set(['fiction', 'thriller', 'sci-fi'])
  );
  const [showMore, setShowMore] = useState(false);

  const toggleGenre = (genreId: string) => {
    const newSelected = new Set(selectedGenres);
    if (newSelected.has(genreId)) {
      newSelected.delete(genreId);
    } else {
      newSelected.add(genreId);
    }
    setSelectedGenres(newSelected);
  };

  const canContinue = selectedGenres.size >= 3;
  const allGenres = showMore ? [...genres, ...extraGenres] : genres;

  const handleContinue = () => {
    if (canContinue) {
      console.log('Selected genres:', Array.from(selectedGenres));
      Alert.alert('Success', 'Your genre preferences have been saved!');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Select Genre</Text>

        <View style={styles.card}>
          <Text style={styles.description}>
            Select the type of book you enjoy reading.
          </Text>

          <View style={styles.genreGrid}>
            {allGenres.map((genre) => (
              <GenreButton
                key={genre.id}
                genre={genre}
                isSelected={selectedGenres.has(genre.id)}
                onToggle={toggleGenre}
              />
            ))}
          </View>

          <TouchableOpacity onPress={() => setShowMore(!showMore)}>
            <Text style={styles.showMore}>
              {showMore ? 'Show less' : 'Show more'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              !canContinue && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!canContinue}
          >
            <Text
              style={[
                styles.continueText,
                !canContinue && styles.continueTextDisabled,
              ]}
            >
              Continue
            </Text>
          </TouchableOpacity>
          <Text style={styles.instruction}>
            Select 3 or more genres to continue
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
  showMore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.accentGreen,
    textAlign: 'center',
    paddingVertical: 10,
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