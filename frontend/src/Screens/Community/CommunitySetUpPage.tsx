import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Image,
  Switch,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Rocket } from 'lucide-react-native';
import Header from '../../components/Header';
import theme from '../../theme';
import { moderateScale } from '../../utils';

const SetupCommunity: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const { width } = useWindowDimensions();
  const [isPrivate, setIsPrivate] = useState(true);
  const [isApprovedOnly, setIsApprovedOnly] = useState(true);
  const [description, setDescription] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.primary} />

      <Header
        title="Setup Community"
        onBack={() => navigation?.goBack()}
      />

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Community Details Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionLabel}>Community Details</Text>
          <View style={styles.detailsCard}>
            <View style={styles.imageWrapper}>
              <Image
                source={{ uri: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._AC_UF1000,1000_QL80_.jpg' }}
                style={styles.bookThumb}
              />
            </View>
            <View style={styles.bookInfo}>
              <Text style={styles.infoLabel}>Community Name</Text>
              <Text style={styles.bookTitleText}>Rich Dad</Text>
              <Text style={[styles.infoLabel, { marginTop: theme.spacing.sm }]}>Linked Books</Text>
              <Text style={styles.authorName}>Psychology of Money</Text>
            </View>
          </View>
          <Text style={styles.noteText}>The community name is permanently linked to the book title</Text>
        </View>

        {/* About This Group Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionLabel}>About This Community</Text>
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={styles.textArea}
              placeholder="What is this community about? e.g 'A place to discuss daily habits and progress...'"
              placeholderTextColor={theme.colors.text.tertiary}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionLabel}>Community Settings</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.cardTitle}>Private Community</Text>
              <Text style={styles.settingSub}>Auto-create dedicated discussion channels for all chapters.</Text>
            </View>
            <Switch
              trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.primary }}
              thumbColor={isPrivate ? theme.colors.white : theme.colors.text.secondary}
              onValueChange={setIsPrivate}
              value={isPrivate}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <Text style={styles.cardTitle}>Approval Required</Text>
              <Text style={styles.settingSub}>New members need approval to view and post content.</Text>
            </View>
            <Switch
              trackColor={{ false: theme.colors.background.tertiary, true: theme.colors.primary }}
              thumbColor={isApprovedOnly ? theme.colors.white : theme.colors.text.secondary}
              onValueChange={setIsApprovedOnly}
              value={isApprovedOnly}
            />
          </View>
        </View>

        {/* Launch Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.launchButton}
            activeOpacity={0.85}
            onPress={() => {
              // Handle launch community
              console.log('Launching community:', { isPrivate, isApprovedOnly, description });
            }}
          >
            <Rocket size={moderateScale(20)} color="#000" style={styles.rocketIcon} />
            <Text style={styles.launchButtonText}>Launch Community</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  sectionContainer: {
    marginBottom: theme.spacing.xl,
  },
  sectionLabel: {
    color: theme.colors.primary,
    fontSize: moderateScale(13),
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: theme.spacing.md,
    textTransform: 'uppercase',
  },
  /* Community Details Card */
  detailsCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: moderateScale(16),
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  imageWrapper: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  bookThumb: {
    width: moderateScale(90),
    height: moderateScale(120),
    borderRadius: moderateScale(12),
  },
  bookInfo: {
    flex: 1,
    marginLeft: theme.spacing.lg,
    justifyContent: 'center',
  },
  infoLabel: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(11),
    fontWeight: '500',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  bookTitleText: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(18),
    fontWeight: '700',
    marginBottom: theme.spacing.md,
    lineHeight: 24,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    color: theme.colors.primary,
    fontSize: moderateScale(13),
    fontWeight: '600',
  },
  noteText: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(12),
    textAlign: 'center',
    marginTop: theme.spacing.md,
    lineHeight: 16,
    fontWeight: '500',
  },
  /* Input Card */
  inputCard: {
    backgroundColor: theme.colors.background.secondary,
    borderRadius: moderateScale(16),
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  inputLabel: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: theme.spacing.md,
  },
  textArea: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(13),
    textAlignVertical: 'top',
    height: moderateScale(100),
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.1)',
    fontFamily: theme.fontFamily.regular,
  },
  /* Settings Section */
  settingRow: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.secondary,
    borderRadius: moderateScale(16),
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(243, 189, 85, 0.15)',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  settingText: {
    flex: 1,
    paddingRight: theme.spacing.md,
  },
  cardTitle: {
    color: theme.colors.text.primary,
    fontSize: moderateScale(14),
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  settingSub: {
    color: theme.colors.text.tertiary,
    fontSize: moderateScale(12),
    lineHeight: 16,
    fontWeight: '500',
  },
  /* Launch Button */
  buttonContainer: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  launchButton: {
    backgroundColor: theme.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(14),
    paddingHorizontal: theme.spacing.lg,
    borderRadius: moderateScale(14),
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  launchButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: moderateScale(16),
    marginLeft: theme.spacing.md,
    letterSpacing: 0.3,
  },
  rocketIcon: {
    marginRight: theme.spacing.sm,
  },
});

export default SetupCommunity;