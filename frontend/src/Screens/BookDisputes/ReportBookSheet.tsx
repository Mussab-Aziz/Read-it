import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { X, ChevronDown, Flag } from 'lucide-react-native';
import {
  submitDispute,
  DisputeReason,
  DISPUTE_REASON_LABELS,
} from '../../services/disputeService';

const REASONS: DisputeReason[] = [
  'copyright_infringement',
  'unauthorized_upload',
  'impersonation',
  'counterfeit_content',
  'other',
];

interface Props {
  visible: boolean;
  bookId: string;
  bookTitle: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ReportBookSheet({ visible, bookId, bookTitle, onClose, onSuccess }: Props) {
  const [reason, setReason] = useState<DisputeReason | ''>('');
  const [description, setDescription] = useState('');
  const [reasonDropdownOpen, setReasonDropdownOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setReason('');
    setDescription('');
    setError('');
    setReasonDropdownOpen(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!reason) {
      setError('Please select a reason.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await submitDispute({ book_id: bookId, reason, description: description.trim() });
      resetForm();
      onSuccess();
    } catch (e: any) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={handleClose}>
      {/* Backdrop */}
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={handleClose} />

      <View style={styles.sheet}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Handle */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <Flag size={20} color="#F3BD55" strokeWidth={2} />
                <Text style={styles.title}>Report Book</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                <X size={20} color="#9E9E9E" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <Text style={styles.bookName} numberOfLines={2}>{bookTitle}</Text>
            <Text style={styles.subtitle}>
              If you believe this book violates your intellectual property or content policies, 
              please report it. Our admin team will review and respond.
            </Text>

            {/* Reason selector */}
            <Text style={styles.label}>Reason *</Text>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setReasonDropdownOpen(o => !o)}
              activeOpacity={0.8}
            >
              <Text style={[styles.dropdownText, !reason && styles.placeholderText]}>
                {reason ? DISPUTE_REASON_LABELS[reason] : 'Select a reason…'}
              </Text>
              <ChevronDown size={18} color="#9E9E9E" strokeWidth={2} />
            </TouchableOpacity>

            {reasonDropdownOpen && (
              <View style={styles.dropdownList}>
                {REASONS.map(r => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.dropdownItem, reason === r && styles.dropdownItemSelected]}
                    onPress={() => {
                      setReason(r);
                      setReasonDropdownOpen(false);
                      setError('');
                    }}
                  >
                    <Text style={[styles.dropdownItemText, reason === r && styles.dropdownItemTextSelected]}>
                      {DISPUTE_REASON_LABELS[r]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Description */}
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Describe the issue in detail. Include proof, links, or any relevant context…"
              placeholderTextColor="#6B6B6B"
              multiline
              numberOfLines={5}
              value={description}
              onChangeText={t => { setDescription(t); setError(''); }}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{description.length} / 1000</Text>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Note */}
            <View style={styles.noteBox}>
              <Text style={styles.noteText}>
                📌 After submitting, you'll be able to chat with our admin team, attach screenshots, 
                and track the status of your report in "My Disputes".
              </Text>
            </View>

            {/* Submit */}
            <TouchableOpacity
              style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#272828" />
              ) : (
                <Text style={styles.submitBtnText}>Submit Report</Text>
              )}
            </TouchableOpacity>

            <View style={{ height: 30 }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#272828',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: Dimensions.get('window').height * 0.88,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4A4A4A',
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FDFCF7',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3A3A3A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookName: {
    fontSize: 13,
    color: '#F3BD55',
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#9E9E9E',
    lineHeight: 19,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FDFCF7',
    marginBottom: 8,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#3A3A3A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4A4A4A',
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 6,
  },
  dropdownText: {
    fontSize: 15,
    color: '#FDFCF7',
  },
  placeholderText: {
    color: '#6B6B6B',
  },
  dropdownList: {
    backgroundColor: '#3A3A3A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4A4A4A',
    marginBottom: 16,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#4A4A4A',
  },
  dropdownItemSelected: {
    backgroundColor: 'rgba(243,189,85,0.12)',
  },
  dropdownItemText: {
    fontSize: 15,
    color: '#FDFCF7',
  },
  dropdownItemTextSelected: {
    color: '#F3BD55',
    fontWeight: '600',
  },
  textArea: {
    backgroundColor: '#3A3A3A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4A4A4A',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#FDFCF7',
    minHeight: 120,
    marginBottom: 4,
  },
  charCount: {
    fontSize: 11,
    color: '#6B6B6B',
    textAlign: 'right',
    marginBottom: 14,
  },
  errorText: {
    fontSize: 13,
    color: '#FF5252',
    marginBottom: 12,
  },
  noteBox: {
    backgroundColor: 'rgba(243,189,85,0.08)',
    borderLeftWidth: 3,
    borderLeftColor: '#F3BD55',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  noteText: {
    fontSize: 12,
    color: '#FDFCF7',
    lineHeight: 18,
  },
  submitBtn: {
    backgroundColor: '#F3BD55',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#272828',
  },
});
