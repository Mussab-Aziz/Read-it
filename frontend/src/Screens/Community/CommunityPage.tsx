import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Community {
  id: string;
  name: string;
  avatar: string;
}

interface Section {
  id: string;
  title: string;
  icon: string;
  showStars: boolean;
  communities: Community[];
}

const communityList: Community[] = [
  {
    id: '1',
    name: 'b/AtomicHabits',
    avatar: 'https://i.pravatar.cc/150?img=5',
  },
  {
    id: '2',
    name: 'b/RichesDadPoorDad',
    avatar: 'https://i.pravatar.cc/150?img=9',
  },
  {
    id: '3',
    name: 'b/ZeroToOne',
    avatar: 'https://i.pravatar.cc/150?img=15',
  },
];

const StackedAvatars: React.FC<{ avatar: string; size: number }> = ({ avatar, size }) => (
  <View style={{ width: size + 8, height: size, position: 'relative' }}>
    <Image
      source={{ uri: avatar }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        position: 'absolute',
        left: 0,
        borderWidth: 1,
        borderColor: '#2A2825',
      }}
    />
    <Image
      source={{ uri: `${avatar}&r=1` }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        position: 'absolute',
        left: size * 0.35,
        borderWidth: 1,
        borderColor: '#2A2825',
      }}
    />
  </View>
);

const CommunityScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const styles = getResponsiveStyles(width);
  const isSmallScreen = width < 380;
  const avatarSize = isSmallScreen ? 22 : 26;
  const iconSize = isSmallScreen ? 20 : 22;

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    discover: true,
    moderating: true,
    yours: true,
  });

  const [starred, setStarred] = useState<Record<string, boolean>>({});

  const sections: Section[] = [
    {
      id: 'discover',
      title: 'Discover Communities',
      icon: 'people-outline',
      showStars: false,
      communities: communityList,
    },
    {
      id: 'moderating',
      title: 'Moderating',
      icon: 'options-outline',
      showStars: true,
      communities: communityList,
    },
    {
      id: 'yours',
      title: 'Your Communities',
      icon: 'create-outline',
      showStars: true,
      communities: communityList,
    },
  ];

  const toggleSection = (sectionId: string) => {
    setExpanded((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  const toggleStar = (key: string) => {
    setStarred((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.headerButton}>
          <Ionicons
            name="chevron-back"
            size={isSmallScreen ? 22 : 26}
            color="#FFF"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Community</Text>

        <TouchableOpacity style={styles.headerButton}>
          <Ionicons
            name="search-outline"
            size={isSmallScreen ? 22 : 26}
            color="#FFF"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {sections.map((section, sectionIndex) => (
          <View key={section.id} style={styles.section}>
            {/* Section Header */}
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => toggleSection(section.id)}
              activeOpacity={0.7}
            >
              <View style={styles.sectionTitleRow}>
                <Ionicons
                  name={section.icon}
                  size={iconSize}
                  color="#F3BD55"
                  style={styles.sectionIcon}
                />
                <Text style={styles.sectionTitle}>{section.title}</Text>
              </View>
              <Ionicons
                name={expanded[section.id] ? 'chevron-up' : 'chevron-down'}
                size={isSmallScreen ? 18 : 20}
                color="#F3BD55"
              />
            </TouchableOpacity>

            {/* Section Items */}
            {expanded[section.id] &&
              section.communities.map((community) => {
                const starKey = `${section.id}-${community.id}`;
                return (
                  <TouchableOpacity
                    key={community.id}
                    style={styles.communityItem}
                    onPress={() => {
                      if (section.id === 'yours') {
                        navigation?.navigate('CommunityFeed', { communityName: community.name });
                      } else {
                        navigation?.navigate('ChatScreen', { contactName: community.name });
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <StackedAvatars avatar={community.avatar} size={avatarSize} />
                    <Text style={styles.communityName}>{community.name}</Text>
                    {section.showStars && (
                      <TouchableOpacity
                        onPress={() => toggleStar(starKey)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={starred[starKey] ? 'star' : 'star-outline'}
                          size={isSmallScreen ? 18 : 20}
                          color={starred[starKey] ? '#F3BD55' : '#F3BD55'}
                        />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                );
              })}
          </View>
        ))}
      </ScrollView>

      {/* Create a Community Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation?.navigate('CommunitySetUpPage')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="pencil-outline"
            size={isSmallScreen ? 16 : 18}
            color="#3A3A3A"
            style={styles.createButtonIcon}
          />
          <Text style={styles.createButtonText}>Create a Community</Text>
        </TouchableOpacity>
      </View>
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
      justifyContent: 'space-between',
      paddingHorizontal: isSmall ? 12 : 16,
      paddingVertical: isSmall ? 12 : 14,
      height: isSmall ? 56 : 62,
    },
    headerButton: {
      padding: 4,
      width: isSmall ? 36 : 40,
    },
    headerTitle: {
      color: '#FFF',
      fontSize: isSmall ? 18 : 20,
      fontWeight: '700',
      fontFamily: 'Inter',
      textAlign: 'center',
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: isSmall ? 16 : 20,
      paddingTop: isSmall ? 16 : 20,
      paddingBottom: isSmall ? 24 : 28,
    },
    section: {
      marginBottom: isSmall ? 24 : 32,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: isSmall ? 12 : 14,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    sectionIcon: {
      marginRight: isSmall ? 8 : 10,
    },
    sectionTitle: {
      color: '#F3BD55',
      fontSize: isSmall ? 15 : 17,
      fontWeight: '600',
      fontFamily: 'Inter',
    },
    communityItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: isSmall ? 10 : 12,
      paddingLeft: isSmall ? 4 : 6,
    },
    communityName: {
      flex: 1,
      color: '#FFF',
      fontSize: isSmall ? 14 : 16,
      fontWeight: '400',
      fontFamily: 'Inter',
      marginLeft: isSmall ? 12 : 16,
    },
    footer: {
      paddingHorizontal: isSmall ? 24 : 32,
      paddingVertical: isSmall ? 16 : 20,
      paddingBottom: isSmall ? 24 : 28,
      alignItems: 'center',
    },
    createButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F3BD55',
      borderRadius: 30,
      paddingVertical: isSmall ? 12 : 14,
      paddingHorizontal: isSmall ? 28 : 36,
      width: '80%',
    },
    createButtonIcon: {
      marginRight: 8,
    },
    createButtonText: {
      color: '#2A2825',
      fontSize: isSmall ? 15 : 16,
      fontWeight: '700',
      fontFamily: 'Inter',
    },
  });
};

export default CommunityScreen;
