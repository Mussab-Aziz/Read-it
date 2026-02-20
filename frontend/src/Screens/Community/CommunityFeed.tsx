import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  useWindowDimensions,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';


interface Post {
  id: string;
  username: string;
  timeAgo: string;
  title: string;
  body: string;
  likes: number;
  comments: number;
  liked: boolean;
}

interface CommunityFeedProps {
  onBack: () => void;
  bookTitle?: string;
  chapterTitle?: string;
  onPostPress?: (postId: string) => void;
  onNewPost?: () => void;
  onPostMenu?: (postId: string) => void;
}

const initialPosts: Post[] = [
  {
    id: '1',
    username: 'U/SamuraiJack',
    timeAgo: '2h ago',
    title: 'Meaning of the "Earth" metaphor?',
    body: 'Musashi mentions that the Earth Scroll is the foundation. Does anyone else interpret this as physical conditioning before strategy? Or is it purely mental grounding?',
    likes: 6,
    comments: 12,
    liked: true,
  },
  {
    id: '2',
    username: 'U/SamuraiJack',
    timeAgo: '2h ago',
    title: 'Meaning of the "Earth" metaphor?',
    body: 'Musashi mentions that the Earth Scroll is the foundation. Does anyone else interpret this as physical conditioning before strategy? Or is it purely mental grounding?',
    likes: 6,
    comments: 12,
    liked: true,
  },
  {
    id: '3',
    username: 'U/SamuraiJack',
    timeAgo: '2h ago',
    title: 'Meaning of the "Earth" metaphor?',
    body: 'Musashi mentions that the Earth Scroll is the foundation. Does anyone else interpret this as physical conditioning before strategy? Or is it purely mental grounding?',
    likes: 6,
    comments: 12,
    liked: true,
  },
];

const CommunityFeed: React.FC<CommunityFeedProps> = ({
  onBack,
  bookTitle = 'The Book Lord of the rings',
  chapterTitle = 'Chapter 1: The Earth',
  onPostPress,
  onNewPost,
  onPostMenu,
}) => {
  const [activeTab, setActiveTab] = useState<'trending' | 'new'>('trending');
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const { width } = useWindowDimensions();
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
            }
          : post,
      ),
    );
  };

  const renderPost = ({ item }: { item: Post }) => (
    <TouchableOpacity
      style={styles.postCard}
      activeOpacity={0.85}
      onPress={() => onPostPress?.(item.id)}
    >
      {/* Post Header */}
      <View style={styles.postHeader}>
        <View style={styles.userRow}>
          <View style={styles.avatarCircle}>
            <Ionicons
              name="person-outline"
              size={isSmallScreen ? 22 : 26}
              color="#F3BD55"
            />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.username}>{item.username}</Text>
            <Text style={styles.timeAgo}>{item.timeAgo}</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => onPostMenu?.(item.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name="ellipsis-horizontal"
            size={isSmallScreen ? 18 : 20}
            color="#9E9E9E"
          />
        </TouchableOpacity>
      </View>

      {/* Post Content */}
      <Text style={styles.postTitle}>{item.title}</Text>
      <Text style={styles.postBody}>{item.body}</Text>

      {/* Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => toggleLike(item.id)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={item.liked ? 'heart' : 'heart-outline'}
            size={isSmallScreen ? 16 : 18}
            color={item.liked ? '#E53935' : '#9E9E9E'}
          />
          <Text style={styles.actionCount}>{item.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
          <Ionicons
            name="chatbubble-outline"
            size={isSmallScreen ? 16 : 18}
            color="#9E9E9E"
          />
          <Text style={styles.actionCount}>{item.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.shareButton} activeOpacity={0.7}>
          <Ionicons
            name="share-social-outline"
            size={isSmallScreen ? 15 : 17}
            color="#E0E0E0"
          />
          <Text style={styles.shareText}>Share</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons
            name="chevron-back"
            size={isSmallScreen ? 22 : 26}
            color="#FFF"
          />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {bookTitle}
          </Text>
          <View style={styles.chapterRow}>
            <Ionicons
              name="book-outline"
              size={isSmallScreen ? 12 : 14}
              color="#F3BD55"
              style={{ marginRight: 4 }}
            />
            <Text style={styles.chapterTitle}>{chapterTitle}</Text>
          </View>
        </View>

        <View style={styles.backButton} />
      </View>

      <View style={styles.divider} />

      {/* Filter Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'trending' && styles.activeTab]}
          onPress={() => setActiveTab('trending')}
          activeOpacity={0.8}
        >
          <Text style={styles.tabEmoji}>🔥</Text>
          <Text
            style={[
              styles.tabText,
              activeTab === 'trending' && styles.activeTabText,
            ]}
          >
            Trending
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'new' && styles.activeTab]}
          onPress={() => setActiveTab('new')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="time-outline"
            size={isSmallScreen ? 14 : 16}
            color={activeTab === 'new' ? '#2A2825' : '#E0E0E0'}
            style={{ marginRight: 4 }}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'new' && styles.activeTabText,
            ]}
          >
            New
          </Text>
        </TouchableOpacity>
      </View>

      {/* Posts List */}
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={onNewPost}
        activeOpacity={0.85}
      >
        <Ionicons
          name="add"
          size={isSmallScreen ? 28 : 32}
          color="#2A2825"
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const getResponsiveStyles = (width: number) => {
  const isSmall = width < 380;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#2A2825',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 10 : 14,
    },
    backButton: {
      width: isSmall ? 32 : 36,
      padding: 4,
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 16 : 18,
      fontWeight: '700',
      fontFamily: 'Inter',
      textAlign: 'center',
      marginBottom: 2,
    },
    chapterRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    chapterTitle: {
      color: '#F3BD55',
      fontSize: isSmall ? 12 : 13,
      fontWeight: '600',
      fontFamily: 'Inter',
    },
    divider: {
      height: 1,
      backgroundColor: 'rgba(255,255,255,0.12)',
      marginHorizontal: isSmall ? 12 : 16,
      marginBottom: isSmall ? 12 : 16,
    },
    tabRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: isSmall ? 12 : 16,
      marginBottom: isSmall ? 12 : 16,
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: isSmall ? 14 : 18,
      paddingVertical: isSmall ? 7 : 9,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.25)',
    },
    activeTab: {
      backgroundColor: '#F3BD55',
      borderColor: '#F3BD55',
    },
    tabEmoji: {
      fontSize: isSmall ? 13 : 15,
      marginRight: 4,
    },
    tabText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '600',
      fontFamily: 'Inter',
    },
    activeTabText: {
      color: '#2A2825',
    },
    listContent: {
      paddingHorizontal: isSmall ? 10 : 14,
      paddingBottom: isSmall ? 90 : 100,
      gap: isSmall ? 12 : 14,
    },
    postCard: {
      backgroundColor: '#3A3734',
      borderRadius: 16,
      padding: isSmall ? 14 : 16,
    },
    postHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: isSmall ? 10 : 12,
    },
    userRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatarCircle: {
      width: isSmall ? 40 : 46,
      height: isSmall ? 40 : 46,
      borderRadius: isSmall ? 20 : 23,
      borderWidth: 1.5,
      borderColor: '#F3BD55',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: isSmall ? 10 : 12,
    },
    userInfo: {
      flex: 1,
    },
    username: {
      color: '#F3BD55',
      fontSize: isSmall ? 13 : 15,
      fontWeight: '700',
      fontFamily: 'Inter',
      marginBottom: 2,
    },
    timeAgo: {
      color: '#9E9E9E',
      fontSize: isSmall ? 11 : 12,
      fontWeight: '400',
      fontFamily: 'Inter',
    },
    postTitle: {
      color: '#FFF',
      fontSize: isSmall ? 14 : 16,
      fontWeight: '700',
      fontFamily: 'Inter',
      marginBottom: isSmall ? 6 : 8,
      lineHeight: isSmall ? 20 : 23,
    },
    postBody: {
      color: '#C0BDB8',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '400',
      fontFamily: 'Inter',
      lineHeight: isSmall ? 19 : 21,
      marginBottom: isSmall ? 12 : 14,
    },
    actionBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#2A2825',
      borderRadius: 30,
      paddingHorizontal: isSmall ? 12 : 14,
      paddingVertical: isSmall ? 8 : 10,
      gap: isSmall ? 12 : 16,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    actionCount: {
      color: '#E0E0E0',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '500',
      fontFamily: 'Inter',
    },
    shareButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      marginLeft: 'auto',
    },
    shareText: {
      color: '#E0E0E0',
      fontSize: isSmall ? 13 : 14,
      fontWeight: '500',
      fontFamily: 'Inter',
    },
    fab: {
      position: 'absolute',
      bottom: isSmall ? 20 : 24,
      right: isSmall ? 16 : 20,
      backgroundColor: '#F3BD55',
      width: isSmall ? 52 : 58,
      height: isSmall ? 52 : 58,
      borderRadius: isSmall ? 26 : 29,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
    },
  });
};

export default CommunityFeed;
