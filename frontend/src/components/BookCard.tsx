/**
 * BookCard Component
 * Reusable card for displaying book information.
 */

import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Bookmark, Headphones, BookOpen } from 'lucide-react-native';
import { colors, borderRadius, shadows, spacing, dimensions } from '../theme';
import { moderateScale, formatPrice } from '../utils';

export interface Book {
  id?: string;
  book_id?: string;
  title: string;
  author?: string;
  author_name?: string;
  image?: string;
  cover_image_url?: string;
  price?: number;
  selling_price?: number;
  pricing_type?: 'free' | 'paid';
  listenTime?: string;
  readTime?: string;
}

type CardVariant = 'default' | 'compact' | 'featured' | 'horizontal';

export interface BookCardProps {
  book: Book;
  variant?: CardVariant;
  showBookmark?: boolean;
  showDuration?: boolean;
  showPrice?: boolean;
  onPress?: () => void;
  onBookmark?: () => void;
  style?: ViewStyle;
  baseUrl?: string;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  variant = 'default',
  showBookmark = false,
  showDuration = false,
  showPrice = false,
  onPress,
  onBookmark,
  style,
  baseUrl = 'http://10.0.2.2:3000',
}) => {
  const bookId = book.book_id || book.id;
  const author = book.author_name || book.author;
  const price = book.selling_price || book.price || 0;
  const isFree = book.pricing_type === 'free' || price === 0;
  
  const imageUri = book.cover_image_url
    ? `${baseUrl}${book.cover_image_url}`
    : book.image || 'https://via.placeholder.com/141x182';

  const renderContent = () => {
    switch (variant) {
      case 'featured':
        return (
          <View style={styles.featuredContainer}>
            <Image source={{ uri: imageUri }} style={styles.featuredImage} />
            <View style={styles.featuredContent}>
              <Text style={styles.featuredTitle}>{book.title}</Text>
              {author && <Text style={styles.featuredAuthor}>{author}</Text>}
              {showPrice && (
                <Text style={styles.featuredPrice}>
                  {formatPrice(price)}
                </Text>
              )}
            </View>
          </View>
        );

      case 'horizontal':
        return (
          <View style={styles.horizontalContainer}>
            <Image source={{ uri: imageUri }} style={styles.horizontalImage} />
            <View style={styles.horizontalContent}>
              <Text style={styles.bookTitle} numberOfLines={2}>{book.title}</Text>
              {author && (
                <Text style={styles.bookAuthor} numberOfLines={1}>{author}</Text>
              )}
              {showPrice && (
                <Text style={styles.bookPrice}>{formatPrice(price)}</Text>
              )}
            </View>
          </View>
        );

      case 'compact':
      default:
        return (
          <>
            <Image source={{ uri: imageUri }} style={styles.bookImage} />
            <View style={styles.bookInfo}>
              <Text style={styles.bookTitle} numberOfLines={1}>{book.title}</Text>
              {author && (
                <Text style={styles.bookAuthor} numberOfLines={1}>{author}</Text>
              )}
              
              {showPrice && (
                <Text style={styles.bookPrice}>{formatPrice(price)}</Text>
              )}
              
              {showBookmark && (
                <TouchableOpacity
                  style={styles.bookmarkButton}
                  onPress={onBookmark}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Bookmark size={13} color={colors.text.primary} />
                </TouchableOpacity>
              )}
            </View>
            
            {showDuration && (book.listenTime || book.readTime) && (
              <View style={styles.durationContainer}>
                {book.listenTime && (
                  <View style={styles.durationBadge}>
                    <Headphones size={16} color={colors.background.primary} />
                    <Text style={styles.durationText}>{book.listenTime}</Text>
                  </View>
                )}
                {book.readTime && (
                  <View style={styles.durationBadge}>
                    <BookOpen size={16} color={colors.background.primary} />
                    <Text style={styles.durationText}>{book.readTime}</Text>
                  </View>
                )}
              </View>
            )}
          </>
        );
    }
  };

  const Wrapper = onPress ? TouchableOpacity : View;
  const wrapperProps = onPress
    ? { onPress, activeOpacity: 0.8 }
    : {};

  return (
    <Wrapper
      style={[
        styles.container,
        variant === 'featured' && styles.featuredWrapper,
        variant === 'horizontal' && styles.horizontalWrapper,
        style,
      ]}
      {...wrapperProps}
    >
      {renderContent()}
    </Wrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    width: dimensions.bookCardWidth,
  },
  bookImage: {
    width: dimensions.bookCardWidth,
    height: dimensions.bookCardHeight,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    ...shadows.md,
  },
  bookInfo: {
    position: 'relative',
  },
  bookTitle: {
    fontSize: moderateScale(13),
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.39,
    marginBottom: spacing.xs,
  },
  bookAuthor: {
    fontSize: moderateScale(11),
    fontWeight: '400',
    color: colors.text.primary,
    opacity: 0.7,
    letterSpacing: 0.33,
  },
  bookPrice: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: colors.primary,
    marginTop: spacing.xs,
  },
  bookmarkButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: spacing.xs,
  },
  durationContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    gap: spacing.xs,
  },
  durationText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: colors.background.primary,
  },

  // Featured variant
  featuredWrapper: {
    width: '100%',
  },
  featuredContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  featuredImage: {
    width: dimensions.bookCardSmallWidth,
    height: dimensions.bookCardSmallHeight,
    borderRadius: borderRadius.md,
    ...shadows.md,
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'center',
  },
  featuredTitle: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.48,
    marginBottom: spacing.sm,
  },
  featuredAuthor: {
    fontSize: moderateScale(11),
    fontWeight: '400',
    color: colors.text.primary,
    opacity: 0.8,
    letterSpacing: 0.33,
    marginBottom: spacing.sm,
  },
  featuredPrice: {
    fontSize: moderateScale(14),
    fontWeight: '700',
    color: colors.primary,
  },

  // Horizontal variant
  horizontalWrapper: {
    width: '100%',
  },
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
  },
  horizontalImage: {
    width: moderateScale(86),
    height: moderateScale(120),
    borderRadius: borderRadius.sm,
    marginRight: spacing.lg,
  },
  horizontalContent: {
    flex: 1,
    justifyContent: 'flex-start',
  },
});

export default BookCard;
