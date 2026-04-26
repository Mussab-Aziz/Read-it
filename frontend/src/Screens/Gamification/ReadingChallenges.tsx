import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { colors as appColors } from '../../theme/colors';
import {
  getMyChallenges,
  createChallenge,
  deleteChallenge,
  ReadingChallenge,
  CreateChallengeData,
} from '../../services/gamificationService';

interface ReadingChallengesProps {
  navigation: any;
}

type Tab = 'active' | 'completed' | 'failed';

const ReadingChallengesScreen: React.FC<ReadingChallengesProps> = ({ navigation }) => {
  const [challenges, setChallenges] = useState<ReadingChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('active');
  const [showModal, setShowModal] = useState(false);

  // Create form state
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [formGoalBooks, setFormGoalBooks] = useState('');
  const [formGoalPages, setFormGoalPages] = useState('');
  const [formGoalMinutes, setFormGoalMinutes] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadChallenges = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyChallenges();
      setChallenges(data);
    } catch (err) {
      console.error('Error loading challenges:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadChallenges();
    }, [loadChallenges])
  );

  const filtered = challenges.filter(c => c.status === activeTab);

  const handleDelete = (challengeId: string, title: string) => {
    Alert.alert(
      'Delete Challenge',
      `Remove "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteChallenge(challengeId);
              setChallenges(prev => prev.filter(c => c.challenge_id !== challengeId));
            } catch {
              Alert.alert('Error', 'Could not delete the challenge.');
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setFormTitle('');
    setFormType('weekly');
    setFormGoalBooks('');
    setFormGoalPages('');
    setFormGoalMinutes('');
    setFormStartDate('');
    setFormEndDate('');
  };

  const handleCreate = async () => {
    if (!formTitle.trim()) {
      Alert.alert('Validation', 'Please enter a challenge title.');
      return;
    }
    if (!formStartDate || !formEndDate) {
      Alert.alert('Validation', 'Please enter start and end dates (YYYY-MM-DD).');
      return;
    }
    const goalBooks = formGoalBooks ? parseInt(formGoalBooks, 10) : undefined;
    const goalPages = formGoalPages ? parseInt(formGoalPages, 10) : undefined;
    const goalMinutes = formGoalMinutes ? parseInt(formGoalMinutes, 10) : undefined;
    if (!goalBooks && !goalPages && !goalMinutes) {
      Alert.alert('Validation', 'Set at least one goal (books, pages, or minutes).');
      return;
    }
    const payload: CreateChallengeData = {
      title: formTitle.trim(),
      type: formType,
      start_date: formStartDate,
      end_date: formEndDate,
      goal_books: goalBooks,
      goal_pages: goalPages,
      goal_minutes: goalMinutes,
    };
    setSubmitting(true);
    try {
      const created = await createChallenge(payload);
      setChallenges(prev => [created, ...prev]);
      resetForm();
      setShowModal(false);
      setActiveTab('active');
    } catch {
      Alert.alert('Error', 'Could not create the challenge.');
    } finally {
      setSubmitting(false);
    }
  };

  const getProgress = (challenge: ReadingChallenge): number => {
    const targets = [
      challenge.goal_books ? challenge.current_books / challenge.goal_books : null,
      challenge.goal_pages ? challenge.current_pages / challenge.goal_pages : null,
      challenge.goal_minutes ? challenge.current_minutes / challenge.goal_minutes : null,
    ].filter(v => v !== null) as number[];
    if (targets.length === 0) return 0;
    const avg = targets.reduce((a, b) => a + b, 0) / targets.length;
    return Math.min(avg, 1);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const TAB_LABELS: { key: Tab; label: string }[] = [
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
    { key: 'failed', label: 'Failed' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#282828" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={32} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Challenges</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowModal(true)}>
          <Icon name="plus" size={24} color={appColors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {TAB_LABELS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={appColors.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="flag-outline" size={48} color="#555" />
              <Text style={styles.emptyText}>
                {activeTab === 'active' ? 'No active challenges.\nTap + to create one!' : `No ${activeTab} challenges.`}
              </Text>
            </View>
          ) : (
            filtered.map(challenge => {
              const progress = getProgress(challenge);
              return (
                <View key={challenge.challenge_id} style={styles.challengeCard}>
                  <View style={styles.challengeHeader}>
                    <View style={styles.typePill}>
                      <Text style={styles.typeText}>{challenge.type}</Text>
                    </View>
                    {activeTab === 'active' && (
                      <TouchableOpacity
                        onPress={() => handleDelete(challenge.challenge_id, challenge.title)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Icon name="trash-can-outline" size={18} color="#888" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <Text style={styles.challengeTitle}>{challenge.title}</Text>

                  <View style={styles.datesRow}>
                    <Icon name="calendar-range" size={13} color="#888" />
                    <Text style={styles.datesText}>
                      {formatDate(challenge.start_date)} – {formatDate(challenge.end_date)}
                    </Text>
                  </View>

                  {/* Goals */}
                  <View style={styles.goalsRow}>
                    {challenge.goal_books != null && (
                      <Text style={styles.goalChip}>
                        📚 {challenge.current_books}/{challenge.goal_books} books
                      </Text>
                    )}
                    {challenge.goal_pages != null && (
                      <Text style={styles.goalChip}>
                        📄 {challenge.current_pages}/{challenge.goal_pages} pages
                      </Text>
                    )}
                    {challenge.goal_minutes != null && (
                      <Text style={styles.goalChip}>
                        ⏱ {challenge.current_minutes}/{challenge.goal_minutes} min
                      </Text>
                    )}
                  </View>

                  {/* Progress bar */}
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` as any }]} />
                  </View>
                  <Text style={styles.progressLabel}>{Math.round(progress * 100)}% complete</Text>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Create Challenge Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Challenge</Text>
              <TouchableOpacity onPress={() => { setShowModal(false); resetForm(); }}>
                <Icon name="close" size={22} color="#AAA" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Title</Text>
              <TextInput
                style={styles.input}
                value={formTitle}
                onChangeText={setFormTitle}
                placeholder="e.g. Read 5 books this month"
                placeholderTextColor="#666"
              />

              <Text style={styles.fieldLabel}>Type</Text>
              <View style={styles.typeRow}>
                {(['daily', 'weekly', 'monthly'] as const).map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.typePillOption, formType === t && styles.typePillOptionActive]}
                    onPress={() => setFormType(t)}
                  >
                    <Text style={[styles.typePillOptionText, formType === t && styles.typePillOptionTextActive]}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Goals (fill at least one)</Text>
              <View style={styles.goalsGrid}>
                <View style={styles.goalField}>
                  <Text style={styles.goalFieldLabel}>Books</Text>
                  <TextInput
                    style={styles.inputSmall}
                    value={formGoalBooks}
                    onChangeText={setFormGoalBooks}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#666"
                  />
                </View>
                <View style={styles.goalField}>
                  <Text style={styles.goalFieldLabel}>Pages</Text>
                  <TextInput
                    style={styles.inputSmall}
                    value={formGoalPages}
                    onChangeText={setFormGoalPages}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#666"
                  />
                </View>
                <View style={styles.goalField}>
                  <Text style={styles.goalFieldLabel}>Minutes</Text>
                  <TextInput
                    style={styles.inputSmall}
                    value={formGoalMinutes}
                    onChangeText={setFormGoalMinutes}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#666"
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>Start Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={formStartDate}
                onChangeText={setFormStartDate}
                placeholder="2025-01-01"
                placeholderTextColor="#666"
              />

              <Text style={styles.fieldLabel}>End Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                value={formEndDate}
                onChangeText={setFormEndDate}
                placeholder="2025-01-31"
                placeholderTextColor="#666"
              />

              <TouchableOpacity
                style={[styles.createBtn, submitting && { opacity: 0.6 }]}
                onPress={handleCreate}
                disabled={submitting}
              >
                {submitting
                  ? <ActivityIndicator color="#282828" />
                  : <Text style={styles.createBtnText}>Create Challenge</Text>
                }
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const palette = {
  background: '#282828',
  cardBg: '#333333',
  primary: '#EAB352',
  textWhite: '#FFFFFF',
  textGrey: '#A3A3A3',
  divider: '#424242',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: palette.divider,
  },
  backButton: { padding: 5 },
  headerTitle: {
    color: palette.textWhite,
    fontSize: 18,
    fontWeight: '500',
  },
  addButton: { padding: 5 },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: palette.divider,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: palette.primary,
  },
  tabText: {
    color: palette.textGrey,
    fontSize: 14,
  },
  tabTextActive: {
    color: palette.primary,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 50,
    gap: 14,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 60,
    gap: 14,
  },
  emptyText: {
    color: palette.textGrey,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  challengeCard: {
    backgroundColor: palette.cardBg,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typePill: {
    backgroundColor: '#4A3C26',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeText: {
    color: palette.primary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  challengeTitle: {
    color: palette.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  datesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  datesText: {
    color: palette.textGrey,
    fontSize: 12,
  },
  goalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goalChip: {
    color: palette.textGrey,
    fontSize: 12,
    backgroundColor: '#3E3E3E',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  progressBg: {
    height: 6,
    backgroundColor: '#5A5A5A',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: palette.primary,
    borderRadius: 3,
  },
  progressLabel: {
    color: palette.textGrey,
    fontSize: 11,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#2C2C2C',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: palette.textWhite,
    fontSize: 18,
    fontWeight: '600',
  },
  fieldLabel: {
    color: palette.textGrey,
    fontSize: 12,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: '#3E3E3E',
    color: palette.textWhite,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typePillOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#3E3E3E',
    alignItems: 'center',
  },
  typePillOptionActive: {
    backgroundColor: '#594B31',
  },
  typePillOptionText: {
    color: palette.textGrey,
    fontSize: 13,
  },
  typePillOptionTextActive: {
    color: palette.primary,
    fontWeight: '600',
  },
  goalsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  goalField: {
    flex: 1,
    gap: 5,
  },
  goalFieldLabel: {
    color: palette.textGrey,
    fontSize: 11,
  },
  inputSmall: {
    backgroundColor: '#3E3E3E',
    color: palette.textWhite,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    fontSize: 14,
    textAlign: 'center',
  },
  createBtn: {
    backgroundColor: palette.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  createBtnText: {
    color: '#282828',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ReadingChallengesScreen;
