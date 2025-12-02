import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface UploadedBook {
  id: string;
  title: string;
  author: string;
  price: string;
  imageUrl: string;
}

const MyUploads = ({ onBack, onEditBook }: { onBack: () => void; onEditBook: (id: string) => void }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 380;
  const isMediumScreen = width >= 380 && width < 480;

  const uploadedBooks: UploadedBook[] = [
    {
      id: '1',
      title: 'Project Hail Mary',
      author: 'Andy War',
      price: '$10',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/dcf7455c66de68fcd3983032bea2a34a9550c499?width=134',
    },
    {
      id: '2',
      title: 'Project Hail Mary',
      author: 'Andy War',
      price: '$10',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/dcf7455c66de68fcd3983032bea2a34a9550c499?width=134',
    },
    {
      id: '3',
      title: 'Project Hail Mary',
      author: 'Andy War',
      price: '$10',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/dcf7455c66de68fcd3983032bea2a34a9550c499?width=134',
    },
    {
      id: '4',
      title: 'Project Hail Mary',
      author: 'Andy War',
      price: '$10',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/dcf7455c66de68fcd3983032bea2a34a9550c499?width=134',
    },
    {
      id: '5',
      title: 'Project Hail Mary',
      author: 'Andy War',
      price: '$10',
      imageUrl:
        'https://api.builder.io/api/v1/image/assets/TEMP/dcf7455c66de68fcd3983032bea2a34a9550c499?width=134',
    },
  ];

  const filteredBooks = uploadedBooks.filter(
    (book) =>
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderBookItem = ({ item }: { item: UploadedBook }) => (
    <View style={getResponsiveStyles(width).bookCardContainer}>
      <View style={getResponsiveStyles(width).bookCardContent}>
        <Image
          source={{ uri: item.imageUrl }}
          style={getResponsiveStyles(width).bookImage}
          resizeMode="cover"
        />

        <View style={getResponsiveStyles(width).bookInfoContainer}>
          <Text
            style={getResponsiveStyles(width).bookTitle}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text style={getResponsiveStyles(width).bookAuthor}>
            {item.author}
          </Text>
          <Text style={getResponsiveStyles(width).bookPrice}>
            {item.price}
          </Text>
        </View>

        <TouchableOpacity
          style={getResponsiveStyles(width).editButton}
          onPress={() => onEditBook(item.id)}
        >
          <Ionicons
            name="create"
            size={isSmallScreen ? 16 : 18}
            color="#272828"
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={getResponsiveStyles(width).container}>
      <View style={getResponsiveStyles(width).header}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons
            name="chevron-back"
            size={isSmallScreen ? 22 : 24}
            color="#D9D9D9"
          />
        </TouchableOpacity>
        <Text style={getResponsiveStyles(width).headerTitle}>My Uploads</Text>
      </View>

      <View style={getResponsiveStyles(width).searchContainer}>
        <TextInput
          style={getResponsiveStyles(width).searchInput}
          placeholder="Search"
          placeholderTextColor="#000"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Ionicons
          name="search"
          size={isSmallScreen ? 24 : 30}
          color="#000"
          style={getResponsiveStyles(width).searchIcon}
        />
      </View>

      <FlatList
        data={filteredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={true}
        contentContainerStyle={getResponsiveStyles(width).listContainer}
        showsVerticalScrollIndicator={false}
      />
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
    },
    bookImage: {
      width: isSmall ? 55 : 67,
      height: isSmall ? 70 : 95,
      borderRadius: 4,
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
      marginBottom: isSmall ? 4 : 8,
    },
    bookPrice: {
      color: '#000',
      fontSize: isSmall ? 13 : 16,
      fontWeight: '700',
      letterSpacing: 0.48,
    },
    editButton: {
      width: isSmall ? 28 : 32,
      height: isSmall ? 28 : 32,
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'transparent',
    },
  });
};

export default MyUploads;
