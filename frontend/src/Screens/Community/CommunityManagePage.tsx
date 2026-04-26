import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  FlatList,
  Switch,
  Alert,
  ActivityIndicator,
  useWindowDimensions,
  RefreshControl,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getCommunityById,
  updateCommunity,
  getReportedPosts,
  updateReportStatus,
  deletePost,
  deleteCommunity,
  getMembers,
  updateMemberRole,
  CommunityMember,
  PostReportWithDetails,
  Community as APICommunity,
} from '../../services/communityService';

interface CommunityManagePageProps {
  navigation?: any;
  route?: any;
}

const CommunityManagePage: React.FC<CommunityManagePageProps> = ({ navigation, route }) => {
  const communityId = route?.params?.communityId;
  const { width } = useWindowDimensions();
  const isSmall = width < 380;

  const [activeTab, setActiveTab] = useState<'settings' | 'reports' | 'members'>('settings');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [approvalRequired, setApprovalRequired] = useState(false);
  const [memberCount, setMemberCount] = useState(0);
  const [originalData, setOriginalData] = useState({ name: '', description: '', isPrivate: false, approvalRequired: false });
  const [currentUserRole, setCurrentUserRole] = useState<'owner' | 'moderator' | 'member' | null>(null);

  // Reports state
  const [reports, setReports] = useState<PostReportWithDetails[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportFilter, setReportFilter] = useState<'pending' | 'reviewed' | 'dismissed'>('pending');
  const [deleting, setDeleting] = useState(false);

  // Members state
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const loadCommunity = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    try {
      const data = await getCommunityById(communityId);
      const c = data.community;
      setName(c.name);
      setDescription(c.description || '');
      setIsPrivate(c.is_private);
      setApprovalRequired(c.approval_required);
      setMemberCount(c.member_count);
      setCurrentUserRole(data.member_role);
      setOriginalData({
        name: c.name,
        description: c.description || '',
        isPrivate: c.is_private,
        approvalRequired: c.approval_required,
      });
    } catch {
      Alert.alert('Error', 'Failed to load community');
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  const loadReports = useCallback(async () => {
    if (!communityId) return;
    setLoadingReports(true);
    try {
      const result = await getReportedPosts(communityId, reportFilter);
      setReports(result);
    } catch {
      setReports([]);
    } finally {
      setLoadingReports(false);
    }
  }, [communityId, reportFilter]);

  const loadMembers = useCallback(async () => {
    if (!communityId) return;
    setLoadingMembers(true);
    try {
      const result = await getMembers(communityId);
      setMembers(result.members);
    } catch {
      setMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  }, [communityId]);

  useEffect(() => {
    loadCommunity();
  }, [loadCommunity]);

  useEffect(() => {
    if (activeTab === 'reports') {
      loadReports();
    } else if (activeTab === 'members') {
      loadMembers();
    }
  }, [activeTab, loadReports, loadMembers]);

  const hasChanges =
    name !== originalData.name ||
    description !== originalData.description ||
    isPrivate !== originalData.isPrivate ||
    approvalRequired !== originalData.approvalRequired;

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Community name is required');
      return;
    }
    setSaving(true);
    try {
      await updateCommunity(communityId, {
        name: name.trim(),
        description: description.trim(),
        is_private: isPrivate,
        approval_required: approvalRequired,
      });
      setOriginalData({
        name: name.trim(),
        description: description.trim(),
        isPrivate,
        approvalRequired,
      });
      Alert.alert('Success', 'Community settings updated');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCommunity = () => {
    Alert.alert(
      'Delete Community',
      'Are you sure you want to delete this community? This action cannot be undone. All posts and discussions will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteCommunity(communityId);
              Alert.alert('Success', 'Community deleted successfully', [
                {
                  text: 'OK',
                  onPress: () => navigation?.navigate('CommunityPage'),
                },
              ]);
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to delete community');
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  const handleUpdateMemberRole = async (memberId: string, userId: string, currentRole: 'owner' | 'moderator' | 'member', memberName: string) => {
    const newRole = currentRole === 'moderator' ? 'member' : 'moderator';
    const roleLabel = newRole === 'moderator' ? 'Moderator' : 'Member';

    Alert.alert(
      `Make ${roleLabel}`,
      `Are you sure you want to set ${memberName} as a ${roleLabel}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await updateMemberRole(communityId, userId, newRole);
              await loadMembers();
              Alert.alert('Success', `${memberName} is now a ${roleLabel}`);
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to update member role');
            }
          },
        },
      ],
    );
  };

  const handleReportAction = (report: PostReportWithDetails, action: 'reviewed' | 'dismissed') => {
    const actionLabel = action === 'reviewed' ? 'mark as reviewed' : 'dismiss';
    Alert.alert(
      `${action === 'reviewed' ? 'Review' : 'Dismiss'} Report`,
      `Are you sure you want to ${actionLabel} this report?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await updateReportStatus(report.report_id, action, communityId);
              setReports(prev => prev.filter(r => r.report_id !== report.report_id));
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.message || 'Failed to update report');
            }
          },
        },
      ],
    );
  };

  const handleDeleteReportedPost = (report: PostReportWithDetails) => {
    Alert.alert('Delete Post', 'Delete this post and dismiss the report?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletePost(report.post_id);
            await updateReportStatus(report.report_id, 'reviewed', communityId);
            setReports(prev => prev.filter(r => r.report_id !== report.report_id));
          } catch (err: any) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to delete post');
          }
        },
      },
    ]);
  };

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const renderMember = ({ item }: { item: CommunityMember }) => {
    const roleColors: Record<string, string> = {
      owner: '#F3BD55',
      moderator: '#FF9800',
      member: '#9E9E9E',
    };

    const getRoleLabel = (role: string) => {
      return role.charAt(0).toUpperCase() + role.slice(1);
    };

    return (
      <View style={styles.memberCard}>
        <View style={styles.memberInfo}>
          {item.user_profile_image_url ? (
            <Image source={{ uri: item.user_profile_image_url }} style={styles.memberAvatar} />
          ) : (
            <View style={[styles.memberAvatar, { backgroundColor: '#3A3734', justifyContent: 'center', alignItems: 'center' }]}>
              <Ionicons name="person" size={20} color="#9E9E9E" />
            </View>
          )}
          <View style={styles.memberDetails}>
            <Text style={styles.memberName}>{item.user_pen_name || item.user_name}</Text>
            <Text style={[styles.memberRole, { color: roleColors[item.role] }]}>{getRoleLabel(item.role)}</Text>
          </View>
        </View>

        {currentUserRole === 'owner' && item.role !== 'owner' && (
          <TouchableOpacity
            style={styles.roleButton}
            onPress={() =>
              handleUpdateMemberRole(
                item.member_id,
                item.user_id,
                item.role,
                item.user_pen_name || item.user_name
              )
            }
          >
            <Text style={styles.roleButtonText}>
              {item.role === 'moderator' ? 'Demote' : 'Make Mod'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const reasonLabels: Record<string, { label: string; color: string }> = {
    spam: { label: 'Spam', color: '#FF9800' },
    harassment: { label: 'Harassment', color: '#F44336' },
    inappropriate: { label: 'Inappropriate', color: '#E91E63' },
    misinformation: { label: 'Misinformation', color: '#9C27B0' },
    other: { label: 'Other', color: '#607D8B' },
  };

  const renderReport = ({ item }: { item: PostReportWithDetails }) => {
    const reason = reasonLabels[item.reason] || reasonLabels.other;
    return (
      <View style={styles.reportCard}>
        {/* Reason badge */}
        <View style={[styles.reasonBadge, { backgroundColor: reason.color + '20' }]}>
          <Ionicons name="flag" size={12} color={reason.color} />
          <Text style={[styles.reasonText, { color: reason.color }]}>{reason.label}</Text>
        </View>

        {/* Reported post preview */}
        <Text style={styles.reportPostTitle} numberOfLines={2}>{item.post_title}</Text>
        <Text style={styles.reportPostBody} numberOfLines={3}>{item.post_body}</Text>

        {/* Post author */}
        <Text style={styles.reportMeta}>
          Post by <Text style={{ color: '#F3BD55' }}>{item.post_author_pen_name || item.post_author_name}</Text>
        </Text>

        {/* Reporter info */}
        <Text style={styles.reportMeta}>
          Reported by <Text style={{ color: '#F3BD55' }}>{item.reporter_pen_name || item.reporter_name}</Text>
          {'  ·  '}{formatTimeAgo(item.created_at)}
        </Text>

        {/* Reporter's description */}
        {item.description && (
          <View style={styles.reportDescBox}>
            <Text style={styles.reportDescLabel}>Reason details:</Text>
            <Text style={styles.reportDescText}>{item.description}</Text>
          </View>
        )}

        {/* Action buttons */}
        {reportFilter === 'pending' && (
          <View style={styles.reportActions}>
            <TouchableOpacity
              style={styles.reportActionBtn}
              onPress={() => handleDeleteReportedPost(item)}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={isSmall ? 14 : 16} color="#F44336" />
              <Text style={[styles.reportActionText, { color: '#F44336' }]}>Delete Post</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.reportActionBtn}
              onPress={() => handleReportAction(item, 'dismissed')}
              activeOpacity={0.7}
            >
              <Ionicons name="close-circle-outline" size={isSmall ? 14 : 16} color="#9E9E9E" />
              <Text style={[styles.reportActionText, { color: '#9E9E9E' }]}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={isSmall ? 22 : 26} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Manage Community</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.divider} />

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
          onPress={() => setActiveTab('settings')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="settings-outline"
            size={isSmall ? 14 : 16}
            color={activeTab === 'settings' ? '#2A2825' : '#E0E0E0'}
            style={{ marginRight: 4 }}
          />
          <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'reports' && styles.activeTab]}
          onPress={() => setActiveTab('reports')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="flag-outline"
            size={isSmall ? 14 : 16}
            color={activeTab === 'reports' ? '#2A2825' : '#E0E0E0'}
            style={{ marginRight: 4 }}
          />
          <Text style={[styles.tabText, activeTab === 'reports' && styles.activeTabText]}>Reports</Text>
        </TouchableOpacity>

        {currentUserRole === 'owner' && (
          <TouchableOpacity
            style={[styles.tab, activeTab === 'members' && styles.activeTab]}
            onPress={() => setActiveTab('members')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="people-outline"
              size={isSmall ? 14 : 16}
              color={activeTab === 'members' ? '#2A2825' : '#E0E0E0'}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabText, activeTab === 'members' && styles.activeTabText]}>Members</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      {activeTab === 'settings' ? (
        <FlatList
          data={[]}
          renderItem={() => null}
          ListHeaderComponent={
            <View style={styles.settingsContent}>
              {/* Community Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Community Name</Text>
                <TextInput
                  style={[styles.fieldInput, styles.disabledInput]}
                  value={name}
                  editable={false}
                  placeholderTextColor="#666"
                  maxLength={150}
                />
                <Text style={styles.fieldHint}>Community name is derived from the book name and cannot be changed</Text>
              </View>

              {/* Description */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Description</Text>
                <TextInput
                  style={[styles.fieldInput, styles.fieldTextArea]}
                  value={description}
                  onChangeText={setDescription}
                  placeholderTextColor="#666"
                  placeholder="Describe what this community is about..."
                  multiline
                  maxLength={500}
                />
                <Text style={styles.charCount}>{description.length}/500</Text>
              </View>

              {/* Members (read-only) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Members</Text>
                <View style={styles.readOnlyField}>
                  <Ionicons name="people-outline" size={18} color="#F3BD55" />
                  <Text style={styles.readOnlyText}>{memberCount.toLocaleString()}</Text>
                </View>
              </View>

              {/* Privacy Toggle */}
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Private Community</Text>
                  <Text style={styles.fieldHint}>Only invited members can see content</Text>
                </View>
                <Switch
                  value={isPrivate}
                  onValueChange={setIsPrivate}
                  trackColor={{ false: '#555', true: 'rgba(243,189,85,0.5)' }}
                  thumbColor={isPrivate ? '#F3BD55' : '#999'}
                />
              </View>

              {/* Approval Toggle */}
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Require Approval</Text>
                  <Text style={styles.fieldHint}>New members need approval to join</Text>
                </View>
                <Switch
                  value={approvalRequired}
                  onValueChange={setApprovalRequired}
                  trackColor={{ false: '#555', true: 'rgba(243,189,85,0.5)' }}
                  thumbColor={approvalRequired ? '#F3BD55' : '#999'}
                />
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={[styles.saveBtn, !hasChanges && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={!hasChanges || saving}
                activeOpacity={0.8}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#2A2825" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                )}
              </TouchableOpacity>

              {/* Delete Community Button */}
              {currentUserRole === 'owner' && (
                <TouchableOpacity
                  style={[styles.deleteBtn, deleting && styles.deleteBtnDisabled]}
                  onPress={handleDeleteCommunity}
                  disabled={deleting}
                  activeOpacity={0.8}
                >
                  {deleting ? (
                    <ActivityIndicator size="small" color="#FF6B6B" />
                  ) : (
                    <>
                      <Ionicons name="trash-outline" size={isSmall ? 16 : 18} color="#FF6B6B" />
                      <Text style={styles.deleteBtnText}>Delete Community</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      ) : activeTab === 'reports' ? (
        <>
          {/* Report Filter Tabs */}
          <View style={styles.filterRow}>
            {(['pending', 'reviewed', 'dismissed'] as const).map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, reportFilter === f && styles.filterChipActive]}
                onPress={() => setReportFilter(f)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterChipText, reportFilter === f && styles.filterChipTextActive]}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loadingReports ? (
            <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={reports}
              renderItem={renderReport}
              keyExtractor={item => item.report_id}
              contentContainerStyle={[styles.listContent, reports.length === 0 && { flex: 1 }]}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={loadingReports} onRefresh={loadReports} tintColor="#F3BD55" />}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Ionicons name="shield-checkmark-outline" size={48} color="#9E9E9E" />
                  <Text style={styles.emptyTitle}>No {reportFilter} reports</Text>
                  <Text style={styles.emptySubtitle}>
                    {reportFilter === 'pending' ? 'All clear! No posts have been reported.' : `No ${reportFilter} reports to show.`}
                  </Text>
                </View>
              }
            />
          )}
        </>
      ) : (
        <>
          {/* Members Tab */}
          {loadingMembers ? (
            <ActivityIndicator size="large" color="#F3BD55" style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={members}
              renderItem={renderMember}
              keyExtractor={item => item.member_id}
              contentContainerStyle={[styles.listContent, members.length === 0 && { flex: 1 }]}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={loadingMembers} onRefresh={loadMembers} tintColor="#F3BD55" />}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Ionicons name="people-outline" size={48} color="#9E9E9E" />
                  <Text style={styles.emptyTitle}>No members</Text>
                  <Text style={styles.emptySubtitle}>Community members will appear here</Text>
                </View>
              }
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2A2825',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Inter',
    flex: 1,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  activeTab: {
    backgroundColor: '#F3BD55',
  },
  tabText: {
    color: '#E0E0E0',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  activeTabText: {
    color: '#2A2825',
  },
  // Settings
  settingsContent: {
    padding: 16,
    gap: 20,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    color: '#E0E0E0',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  fieldHint: {
    color: '#9E9E9E',
    fontSize: 12,
    fontFamily: 'Inter',
    marginTop: 2,
  },
  fieldInput: {
    backgroundColor: '#3A3734',
    color: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    fontFamily: 'Inter',
  },
  disabledInput: {
    backgroundColor: '#2A2825',
    color: '#9E9E9E',
    borderColor: 'rgba(255,255,255,0.06)',
  },
  fieldTextArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    color: '#666',
    fontSize: 11,
    textAlign: 'right',
    fontFamily: 'Inter',
  },
  readOnlyField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#3A3734',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  readOnlyText: {
    color: '#9E9E9E',
    fontSize: 15,
    fontFamily: 'Inter',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#3A3734',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  saveBtn: {
    backgroundColor: '#F3BD55',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveBtnText: {
    color: '#2A2825',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Inter',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#FF6B6B',
  },
  deleteBtnDisabled: {
    opacity: 0.5,
  },
  deleteBtnText: {
    color: '#FF6B6B',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  // Reports
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: {
    backgroundColor: 'rgba(243,189,85,0.2)',
  },
  filterChipText: {
    color: '#9E9E9E',
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Inter',
  },
  filterChipTextActive: {
    color: '#F3BD55',
  },
  listContent: {
    padding: 16,
  },
  reportCard: {
    backgroundColor: '#3A3734',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  reasonBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 10,
  },
  reasonText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  reportPostTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: 'Inter',
    marginBottom: 4,
  },
  reportPostBody: {
    color: '#9E9E9E',
    fontSize: 13,
    fontFamily: 'Inter',
    lineHeight: 18,
    marginBottom: 10,
  },
  reportMeta: {
    color: '#9E9E9E',
    fontSize: 12,
    fontFamily: 'Inter',
    marginBottom: 4,
  },
  reportDescBox: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
    marginBottom: 4,
  },
  reportDescLabel: {
    color: '#9E9E9E',
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Inter',
    marginBottom: 4,
  },
  reportDescText: {
    color: '#E0E0E0',
    fontSize: 13,
    fontFamily: 'Inter',
    lineHeight: 18,
  },
  reportActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  reportActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  reportActionText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3A3734',
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  memberRole: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Inter',
    marginTop: 2,
  },
  roleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(243,189,85,0.15)',
  },
  roleButtonText: {
    color: '#F3BD55',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubtitle: {
    color: '#9E9E9E',
    fontSize: 13,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default CommunityManagePage;
