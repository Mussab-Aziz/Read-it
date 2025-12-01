import React from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'react-native-feather';

interface Notification {
  id: number;
  userName: string;
  message: string;
  timeAgo: string;
  userAvatar: string;
  bookCover: string;
}

const notifications: Notification[] = [
  {
    id: 1,
    userName: 'Peter',
    message: 'Peter purchased your book',
    timeAgo: '15 hours ago',
    userAvatar: 'https://api.builder.io/api/v1/image/assets/TEMP/b5ea1ab30297c5e945e87913baa37345021732b7?width=120',
    bookCover: 'https://api.builder.io/api/v1/image/assets/TEMP/5df4d3f6c246d30c14c477eb0799c0b90031f275?width=80',
  },
  {
    id: 2,
    userName: 'Peter',
    message: 'Peter purchased your book',
    timeAgo: '15 hours ago',
    userAvatar: 'https://api.builder.io/api/v1/image/assets/TEMP/b5ea1ab30297c5e945e87913baa37345021732b7?width=120',
    bookCover: 'https://api.builder.io/api/v1/image/assets/TEMP/5df4d3f6c246d30c14c477eb0799c0b90031f275?width=80',
  },
  {
    id: 3,
    userName: 'Peter',
    message: 'Peter purchased your book',
    timeAgo: '15 hours ago',
    userAvatar: 'https://api.builder.io/api/v1/image/assets/TEMP/b5ea1ab30297c5e945e87913baa37345021732b7?width=120',
    bookCover: 'https://api.builder.io/api/v1/image/assets/TEMP/5df4d3f6c246d30c14c477eb0799c0b90031f275?width=80',
  },
  {
    id: 4,
    userName: 'Peter',
    message: 'Peter purchased your book',
    timeAgo: '15 hours ago',
    userAvatar: 'https://api.builder.io/api/v1/image/assets/TEMP/b5ea1ab30297c5e945e87913baa37345021732b7?width=120',
    bookCover: 'https://api.builder.io/api/v1/image/assets/TEMP/5df4d3f6c246d30c14c477eb0799c0b90031f275?width=80',
  },
  {
    id: 5,
    userName: 'Peter',
    message: 'Peter purchased your book',
    timeAgo: '15 hours ago',
    userAvatar: 'https://api.builder.io/api/v1/image/assets/TEMP/b5ea1ab30297c5e945e87913baa37345021732b7?width=120',
    bookCover: 'https://api.builder.io/api/v1/image/assets/TEMP/5df4d3f6c246d30c14c477eb0799c0b90031f275?width=80',
  },
  {
    id: 6,
    userName: 'Peter',
    message: 'Peter purchased your book',
    timeAgo: '15 hours ago',
    userAvatar: 'https://api.builder.io/api/v1/image/assets/TEMP/b5ea1ab30297c5e945e87913baa37345021732b7?width=120',
    bookCover: 'https://api.builder.io/api/v1/image/assets/TEMP/5df4d3f6c246d30c14c477eb0799c0b90031f275?width=80',
  },
];

const NotificationsScreen = () => {
  const renderNotification = ({ item }: { item: Notification }) => (
    <View style={styles.notificationCard}>
      <View style={styles.notificationContent}>
        <Image
          source={{ uri: item.userAvatar }}
          style={styles.avatar}
        />
        <View style={styles.textContainer}>
          <Text style={styles.message}>{item.message}</Text>
          <Text style={styles.timeAgo}>{item.timeAgo}</Text>
        </View>
        <Image
          source={{ uri: item.bookCover }}
          style={styles.bookCover}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#3A3A3A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <ArrowLeft width={24} height={24} stroke="white" strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Notifications List */}
      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        scrollEnabled={true}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3A3A3A',
  },
  header: {
    height: 88,
    backgroundColor: '#3A3A3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(224, 224, 224, 0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
    fontFamily: 'Noto Sans',
    letterSpacing: -0.408,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 172,
  },
  notificationCard: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
    backgroundColor: '#3A3A3A',
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  textContainer: {
    flex: 1,
  },
  message: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FFFFFF',
    fontFamily: 'Noto Sans',
    marginBottom: 2,
  },
  timeAgo: {
    fontSize: 12,
    fontWeight: '400',
    color: '#919191',
    fontFamily: 'Noto Sans',
  },
  bookCover: {
    width: 40,
    height: 60,
    borderRadius: 4,
  },
});

export default NotificationsScreen;