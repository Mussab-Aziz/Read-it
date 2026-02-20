import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors } from '../../theme';

const { width } = Dimensions.get('window');

const AudioBookPlayer: React.FC = () => {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

        {/* --- Header --- */}
        <View style={styles.header}>
          <TouchableOpacity>
            <Icon name="chevron-left" size={30} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Rich Dad</Text>
            <Text style={styles.headerSubtitle}>Chapter 1: SlowStart</Text>
          </View>
          <TouchableOpacity>
            <Icon name="format-list-bulleted" size={28} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        {/* --- Book Cover --- */}
        <View style={styles.coverContainer}>
          <Image
            source={{
              uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg',
            }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        </View>

        {/* --- Player Controls Area --- */}
        <View style={styles.controlsContainer}>
          <Text style={styles.chapterProgressText}>
            Chapter 1: SlowStart : 12:40 Left
          </Text>

          {/* Progress Bar */}
          <View style={styles.progressBarBackground}>
            <View style={[styles.progressBarFill, { width: '40%' }]} />
          </View>

          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>08:15</Text>
            <Text style={styles.timeText}>20:55</Text>
          </View>

          {/* Playback Buttons */}
          <View style={styles.playbackWrapper}>
            <TouchableOpacity>
              <Icon name="skip-previous" size={50} color={colors.text.primary} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.playButton}>
              <Icon name="play" size={50} color={colors.black} />
            </TouchableOpacity>

            <TouchableOpacity>
              <Icon name="skip-next" size={50} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 80,
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: 'serif', // Gives it that book-ish feel
  },
  headerSubtitle: {
    color: colors.primary,
    fontSize: 14,
    marginTop: 4,
    fontWeight: '600',
  },
  coverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  coverImage: {
    width: width * 0.65,
    height: width * 0.9,
    borderRadius: 10,
    elevation: 10, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  controlsContainer: {
    paddingHorizontal: 30,
    paddingBottom: 50,
  },
  chapterProgressText: {
    color: colors.primary,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 15,
  },
  progressBarBackground: {
    height: 4,
    backgroundColor: colors.border.primary,
    borderRadius: 2,
    width: '100%',
  },
  progressBarFill: {
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  timeText: {
    color: colors.text.primary,
    fontSize: 12,
  },
  playbackWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 30,
    paddingHorizontal: 20,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AudioBookPlayer;