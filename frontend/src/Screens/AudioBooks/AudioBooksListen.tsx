import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import { ChevronLeft, Volume2, AlertTriangle } from 'lucide-react-native';
import { colors, spacing } from '../../theme';
import { moderateScale } from '../../utils/responsive';
import { audiobookService, Audiobook } from '../../services/audiobookService';

const { width } = Dimensions.get('window');

const AudioBookPlayer: React.FC<{ route?: any; navigation?: any }> = ({
  route,
  navigation,
}) => {
  const audiobookId = route?.params?.audiobookId;
  const bookId = route?.params?.bookId;

  // If no audiobookId provided, go back
  useEffect(() => {
    if (!audiobookId) {
      navigation?.goBack();
    }
  }, [audiobookId]);

  // --- Audio State ---
  const soundRef = useRef<any>(null); // Reference to Audio.Sound
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);

  // --- Audiobook Data ---
  const [audiobook, setAudiobook] = useState<Audiobook | null>(null);
  const [audioStreamUrl, setAudioStreamUrl] = useState<string | null>(null);

  // --- Auto-save Position ---
  const positionSaveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Load audiobook data and initialize player ───
  useEffect(() => {
    if (!audiobookId) return;
    const loadAudiobook = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch audiobook details
        const audiobookStr = String(audiobookId);
        const audioData = await audiobookService.getAudiobook(audiobookStr);
        setAudiobook(audioData);

        // Get stream URL
        const streamUrl = audiobookService.getAudioStreamUrl(audiobookStr);
        setAudioStreamUrl(streamUrl);

        // Load previous playback position
        const playbackData = await audiobookService.getCurrentPlayback(
          audiobookStr
        );
        if (playbackData) {
          setCurrentPosition(playbackData.current_position_milliseconds || 0);
        }
      } catch (err: any) {
        console.error('Failed to load audiobook:', err);
        setError(err.message || 'Failed to load audiobook');
      } finally {
        setIsLoading(false);
      }
    };

    loadAudiobook();

    return () => {
      // Cleanup on unmount
      if (positionSaveIntervalRef.current) {
        clearInterval(positionSaveIntervalRef.current);
      }
    };
  }, [audiobookId]);

  // ─── Initialize audio player ───
  useEffect(() => {
    if (!audioStreamUrl) return;

    const initializePlayer = async () => {
      try {
        // Set audio mode for playback
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
        });

        // Create and configure audio sound
        const { sound } = await Audio.Sound.createAsync(
          { uri: audioStreamUrl },
          { shouldPlay: false, progressUpdateIntervalMillis: 500 }
        );
        soundRef.current = sound;
        
        // Set up status update listener
        sound.setOnPlaybackStatusUpdate(handlePlaybackStatusUpdate);
        
        // Get initial status
        const status = await sound.getStatusAsync();
        if (status.isLoaded) {
          setDuration(status.durationMillis || 0);
          if (currentPosition > 0) {
            await sound.setPositionAsync(currentPosition);
          }
        }
      } catch (err: any) {
        console.error('Failed to initialize player:', err);
        setError('Failed to initialize audio player');
      }
    };

    initializePlayer();

    return () => {
      // Cleanup
      if (soundRef.current) {
        try {
          soundRef.current.unloadAsync?.();
          soundRef.current = null;
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    };
  }, [audioStreamUrl, currentPosition, audiobook]);

  // ─── Setup auto-save position (every 30 seconds) ───
  useEffect(() => {
    if (!isPlaying || !audiobook) return;

    positionSaveIntervalRef.current = setInterval(async () => {
      try {
        await audiobookService.savePlaybackPosition(
          audiobook.audiobook_id,
          currentPosition,
          duration
        );
      } catch (err) {
        console.error('Failed to save playback position:', err);
      }
    }, 30000); // Save every 30 seconds

    return () => {
      if (positionSaveIntervalRef.current) {
        clearInterval(positionSaveIntervalRef.current);
      }
    };
  }, [isPlaying, currentPosition, duration, audiobook]);

  // ─── Playback status update handler ───
  const handlePlaybackStatusUpdate = (status: any) => {
    if (!status.isLoaded) return;

    setDuration(status.durationMillis || 0);
    setCurrentPosition(status.positionMillis || 0);
    setIsPlaying(status.isPlaying);

    // Auto-save final position when audio completes
    if (status.isPlaying === false && status.positionMillis !== undefined) {
      if (
        status.positionMillis >= (status.durationMillis || 0) * 0.95
      ) {
        // Completed (95% or more)
        handleCompletion();
      }
    }
  };

  // ─── Handle audio completion ───
  const handleCompletion = async () => {
    try {
      if (audiobook) {
        await audiobookService.markAsCompleted(audiobook.audiobook_id);
        Alert.alert(
          'Audiobook Completed',
          `You've finished "${audiobook.title}"!`
        );
      }
    } catch (err) {
      console.error('Failed to mark as completed:', err);
    }
  };

  // ─── Play/Pause ───
  const handlePlayPause = async () => {
    if (!soundRef.current) return;

    try {
      const status = await soundRef.current.getStatusAsync();
      if (status.isPlaying) {
        await soundRef.current.pauseAsync();
      } else {
        await soundRef.current.playAsync();
      }
    } catch (err) {
      console.error('Play/pause error:', err);
      setError('Failed to control playback');
    }
  };

  // ─── Skip forward/backward (15 seconds) ───
  const handleSkip = async (seconds: number) => {
    if (!soundRef.current) return;

    try {
      const status = await soundRef.current.getStatusAsync();
      if (status.isLoaded) {
        const newPosition = Math.max(
          0,
          Math.min(
            (status.positionMillis || 0) + seconds * 1000,
            status.durationMillis || 0
          )
        );
        await soundRef.current.setPositionAsync(newPosition);
      }
    } catch (err) {
      console.error('Skip error:', err);
      setError('Failed to skip');
    }
  };

  // ─── Change playback rate ───
  const handlePlaybackRateChange = async () => {
    if (!soundRef.current) return;

    const rates = [1.0, 1.25, 1.5, 2.0];
    const currentIndex = rates.indexOf(playbackRate);
    const nextRate = rates[(currentIndex + 1) % rates.length];

    try {
      await soundRef.current.setRateAsync(nextRate, true);
      setPlaybackRate(nextRate);
    } catch (err) {
      console.error('Playback rate error:', err);
    }
  };

  // ─── Format time ───
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60)
        .toString()
        .padStart(2, '0')}`;
    }
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const remainingTime = Math.max(0, duration - currentPosition);
  const progressPercentage = duration > 0 ? (currentPosition / duration) * 100 : 0;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading audiobook...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !audiobook) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.centerContainer, { paddingHorizontal: spacing.lg }]}>
          <AlertTriangle
            size={moderateScale(48)}
            color={colors.status.error}
          />
          <Text style={styles.errorTitle}>Failed to Load</Text>
          <Text style={styles.errorDescription}>
            {error || 'Audiobook not found'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation?.goBack()}
          >
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background.primary} />

      {/* --- Header --- */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            // Save position before leaving
            if (audiobook && currentPosition > 0) {
              audiobookService.savePlaybackPosition(
                audiobook.audiobook_id,
                currentPosition,
                duration
              );
            }
            navigation?.goBack();
          }}
        >
          <ChevronLeft size={moderateScale(28)} color={colors.text.primary} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {audiobook?.title || 'Audiobook'}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {audiobook?.narrator_name || 'Narrated by...'}
          </Text>
        </View>
        <TouchableOpacity onPress={handlePlaybackRateChange}>
          <Text style={styles.playbackRateButton}>{playbackRate}x</Text>
        </TouchableOpacity>
      </View>

      {/* --- Book Cover --- */}
      <View style={styles.coverContainer}>
        <Image
          source={{ uri: audiobook?.cover_image_url || 'https://via.placeholder.com/200' }}
          style={styles.coverImage}
          resizeMode="cover"
        />
      </View>

      {/* --- Player Controls Area --- */}
      <View style={styles.controlsContainer}>
        {/* Chapter Progress */}
        <Text style={styles.chapterProgressText}>
          {audiobook?.title || 'Audiobook'} • {formatTime(remainingTime)} left
        </Text>

        {/* Progress Bar */}
        <TouchableOpacity
          style={styles.progressBarBackground}
          onPress={async (event) => {
            if (!soundRef.current) return;
            const { locationX } = event.nativeEvent;
            const percentage = locationX / (width - 60); // 30px padding on each side
            const newPosition = percentage * duration;
            await soundRef.current.setPositionAsync(newPosition);
          }}
        >
          <View
            style={[
              styles.progressBarFill,
              { width: `${Math.min(progressPercentage, 100)}%` },
            ]}
          />
        </TouchableOpacity>

        {/* Time Display */}
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(currentPosition)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>

        {/* Playback Buttons */}
        <View style={styles.playbackWrapper}>
          {/* Skip Back 15s */}
          <TouchableOpacity
            style={styles.skipButton}
            onPress={() => handleSkip(-15)}
          >
            <Text style={styles.skipButtonText}>-15s</Text>
          </TouchableOpacity>

          {/* Play/Pause Button */}
          <TouchableOpacity
            style={styles.playButton}
            onPress={handlePlayPause}
            disabled={isLoading}
          >
            <Text style={styles.playButtonIcon}>
              {isPlaying ? '⏸' : '▶'}
            </Text>
          </TouchableOpacity>

          {/* Skip Forward 15s */}
          <TouchableOpacity
            style={styles.skipButton}
            onPress={() => handleSkip(15)}
          >
            <Text style={styles.skipButtonText}>+15s</Text>
          </TouchableOpacity>
        </View>

        {/* Additional Controls */}
        <View style={styles.additionalControls}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => Alert.alert('Coming Soon', 'Bookmark feature coming soon')}
          >
            <Volume2 size={moderateScale(20)} color={colors.primary} />
            <Text style={styles.controlButtonText}>Bookmark</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => Alert.alert('Speed', `Current playback speed: ${playbackRate}x`)}
          >
            <Text style={styles.speedDisplay}>{playbackRate}x</Text>
            <Text style={styles.controlButtonText}>Speed</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.text.secondary,
    fontSize: moderateScale(16),
  },
  errorTitle: {
    color: colors.text.primary,
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    marginVertical: spacing.sm,
  },
  errorDescription: {
    color: colors.text.secondary,
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  retryButtonText: {
    color: colors.black,
    fontSize: moderateScale(16),
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.primary,
    fontSize: moderateScale(18),
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: colors.text.secondary,
    fontSize: moderateScale(13),
    marginTop: spacing.xs,
  },
  playbackRateButton: {
    color: colors.primary,
    fontSize: moderateScale(14),
    fontWeight: 'bold',
    minWidth: 40,
    textAlign: 'right',
  },
  coverContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  coverImage: {
    width: width * 0.65,
    height: width * 0.9,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
  },
  controlsContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  chapterProgressText: {
    color: colors.primary,
    textAlign: 'center',
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: spacing.lg,
  },
  progressBarBackground: {
    height: moderateScale(6),
    backgroundColor: colors.border.primary,
    borderRadius: 3,
    width: '100%',
    marginBottom: spacing.md,
  },
  progressBarFill: {
    height: moderateScale(6),
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing['2xl'],
  },
  timeText: {
    color: colors.text.secondary,
    fontSize: moderateScale(12),
    fontWeight: '500',
  },
  playbackWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['2xl'],
    gap: spacing.md,
  },
  skipButton: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    color: colors.primary,
    fontSize: moderateScale(13),
    fontWeight: 'bold',
  },
  playButton: {
    flex: 1,
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: spacing.sm,
  },
  playButtonIcon: {
    fontSize: moderateScale(32),
    color: colors.black,
  },
  additionalControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: spacing.lg,
  },
  controlButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  controlButtonText: {
    color: colors.text.secondary,
    fontSize: moderateScale(12),
  },
  speedDisplay: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: colors.primary,
  },
});

export default AudioBookPlayer;