/**
 * Upload Options Modal
 * A polished bottom sheet modal showing upload options for authors:
 * Book Summaries, Ebooks, Shorts, and Audio Books.
 */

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
  BookOpen,
  Upload,
  Clock,
  Headphones,
  X,
  ChevronRight,
} from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../theme';
import { moderateScale } from '../utils/responsive';

interface UploadOption {
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<any>;
  screen: string;
  accentColor: string;
}

const UPLOAD_OPTIONS: UploadOption[] = [
  {
    id: 'summary',
    label: 'Book Summary',
    description: 'Share key insights from books',
    icon: BookOpen,
    screen: 'CreateSummary',
    accentColor: '#F3BD55',
  },
  {
    id: 'ebook',
    label: 'Upload Ebook',
    description: 'Publish your written works',
    icon: Upload,
    screen: 'UploadBook',
    accentColor: '#4ADE80',
  },
  {
    id: 'short',
    label: 'Create Short',
    description: 'Post quotes & excerpts',
    icon: Clock,
    screen: 'CreateShort',
    accentColor: '#60A5FA',
  },
  {
    id: 'audiobook',
    label: 'Audio Book',
    description: 'Upload audio narrations',
    icon: Headphones,
    screen: 'AddAudioBook',
    accentColor: '#C084FC',
  },
];

export interface UploadOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectOption: (screen: string) => void;
}

export const UploadOptionsModal: React.FC<UploadOptionsModalProps> = ({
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
          {/* Handle bar */}
          <View style={styles.handleBar} />

          {/* Title Row */}
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.title}>Create New</Text>
              <Text style={styles.subtitle}>What would you like to create?</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              activeOpacity={0.7}
            >
              <X size={moderateScale(20)} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>

          {/* Options List */}
          <View style={styles.optionsList}>
            {UPLOAD_OPTIONS.map((option, index) => {
              const IconComp = option.icon;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionItem,
                    index < UPLOAD_OPTIONS.length - 1 && styles.optionItemBorder,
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

export default UploadOptionsModal;
