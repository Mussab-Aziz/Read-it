import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Platform,
} from 'react-native';
import {
  Users,
  BookOpen,
  ScrollText,
  Headphones,
  X,
  ChevronRight,
} from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../theme';
import { moderateScale } from '../utils/responsive';

interface ReadingOption {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  screen: string;
  accentColor: string;
}

const READING_OPTIONS: ReadingOption[] = [
  {
    id: 'co-read',
    label: 'Co-read',
    description: 'Start a collaborative reading session',
    icon: Users,
    screen: 'CoReadingSessionsList',
    accentColor: '#60A5FA',
  },
  {
    id: 'solo-read',
    label: 'Solo Read',
    description: 'Continue reading from your library',
    icon: BookOpen,
    screen: 'ReaderLibrary',
    accentColor: '#F3BD55',
  },
  {
    id: 'summary',
    label: 'Summary',
    description: 'Read concise key points',
    icon: ScrollText,
    screen: 'SummaryFeed',
    accentColor: '#4ADE80',
  },
  {
    id: 'audio-book',
    label: 'Audio Book',
    description: 'Listen while on the go',
    icon: Headphones,
    screen: 'AudioBooksLibrary',
    accentColor: '#C084FC',
  },
];

export interface ReadingOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectOption: (screen: string) => void;
}

const ReadingOptionsModal: React.FC<ReadingOptionsModalProps> = ({
  visible,
  onClose,
  onSelectOption,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handleBar} />

          <View style={styles.titleRow}>
            <View>
              <Text style={styles.title}>Choose Reading Mode</Text>
              <Text style={styles.subtitle}>How would you like to read today?</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <X size={moderateScale(20)} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>

          <View style={styles.optionsList}>
            {READING_OPTIONS.map((option, index) => {
              const IconComp = option.icon;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionItem,
                    index < READING_OPTIONS.length - 1 && styles.optionItemBorder,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => {
                    onClose();
                    onSelectOption(option.screen);
                  }}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      { backgroundColor: `${option.accentColor}15` },
                    ]}
                  >
                    <IconComp
                      size={moderateScale(22)}
                      color={option.accentColor}
                      strokeWidth={2}
                    />
                  </View>
                  <View style={styles.optionTextGroup}>
                    <Text style={styles.optionLabel}>{option.label}</Text>
                    <Text style={styles.optionDescription}>
                      {option.description}
                    </Text>
                  </View>
                  <ChevronRight
                    size={moderateScale(18)}
                    color={colors.text.tertiary}
                    strokeWidth={1.5}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background.secondary,
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingHorizontal: spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? spacing['4xl'] : spacing['2xl'],
    paddingTop: spacing.md,
  },
  handleBar: {
    width: moderateScale(36),
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing['2xl'],
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: moderateScale(13),
    fontWeight: '400',
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  closeButton: {
    padding: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: borderRadius.full,
  },
  optionsList: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(16),
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  optionItemBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  iconCircle: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTextGroup: {
    flex: 1,
  },
  optionLabel: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: colors.text.primary,
    letterSpacing: 0.1,
  },
  optionDescription: {
    fontSize: moderateScale(12),
    fontWeight: '400',
    color: colors.text.tertiary,
    marginTop: 2,
  },
});

export default ReadingOptionsModal;
