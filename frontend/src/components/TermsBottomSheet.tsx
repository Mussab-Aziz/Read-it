import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const colors = {
  bg: '#3A3A3A',
  primary: '#F3BD55',
  white: '#D9D9D9',
  black: '#000000',
  textGray: '#CACACA',
};

type UserRole = 'reader' | 'writer';

interface TermsBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  userRole: UserRole;
}

interface TermsSection {
  heading: string;
  points: string[];
  prefix?: string;
}

const READER_TERMS: { title: string; sections: TermsSection[] } = {
  title: 'Terms and Conditions for Readers',
  sections: [
    {
      heading: '1. Account Registration and Use',
      points: [
        'Readers must create an account using accurate, complete, and up-to-date information.',
        'Each account is personal and non-transferable. Account sharing is strictly prohibited.',
        'Users are responsible for maintaining the confidentiality of their login credentials.',
      ],
    },
    {
      heading: '2. Access to Content',
      points: [
        'Readers may access digital content only after it has been successfully purchased, unlocked, or made available through the App.',
        'Purchased digital content will remain accessible in the user\'s library even if the original content provider later removes the content or terminates their account.',
        'Access is limited to personal, non-commercial use only.',
      ],
    },
    {
      heading: '3. Content Usage Restrictions',
      points: [
        'Readers may not copy, reproduce, distribute, share, resell, or publicly display any content obtained through the App.',
        'Any attempt to bypass digital restrictions or misuse content is strictly prohibited.',
      ],
    },
    {
      heading: '4. User Conduct',
      points: [
        'Readers must behave respectfully within community spaces and social features.',
        'Harassment, abusive language, hate speech, or disruptive behavior toward other users is not permitted.',
        'Read-it reserves the right to suspend or terminate accounts found engaging in misuse, abuse, or violation of these terms.',
      ],
    },
    {
      heading: '5. Enforcement and Termination',
      points: [
        'Violation of these Terms may result in warnings, temporary suspension, or permanent account termination without prior notice.',
        'Read-it may restrict access to features or content to ensure platform safety and compliance.',
      ],
    },
  ],
};

const WRITER_TERMS: { title: string; sections: TermsSection[] } = {
  title: 'Terms and Conditions for Writers',
  sections: [
    {
      heading: '1. Account Registration and Responsibilities',
      points: [
        'Writers must provide accurate profile information and maintain up-to-date content details.',
        'Writer accounts are personal and may not be shared or transferred.',
        'Writers are responsible for all content uploaded through their account.',
      ],
    },
    {
      heading: '2. Content Ownership and Licensing',
      points: [
        'Writers retain full ownership of their original content.',
        'By uploading content, Writers grant Read-it a non-exclusive, royalty-free license to host, display, distribute, and promote the content within the App.',
        'This license is required to operate, market, and improve the Service.',
      ],
    },
    {
      heading: '3. Content Guidelines',
      points: [
        'Uploaded content must not be illegal, defamatory, offensive, or violate applicable laws.',
        'Writers must not upload copyrighted material unless they own the rights or have explicit permission.',
        'Read-it reserves the right to review, moderate, or remove content that violates platform guidelines.',
      ],
    },
    {
      heading: '4. Monetization and Earnings',
      points: [
        'Writer earnings are subject to Read-it\'s commission policy and payout schedule.',
        'Payments will only be processed through supported payout methods and after meeting minimum payout thresholds (if applicable).',
        'Read-it is not responsible for delays caused by third-party payment providers.',
      ],
    },
    {
      heading: '5. Prohibited Activities',
      points: [
        'Upload copyrighted material without authorization.',
        'Engage in harassment or offensive behavior toward other users.',
        'Attempt to hack, exploit, or manipulate the App, its content, or its monetization mechanisms.',
      ],
      prefix: 'Writers must not:',
    },
    {
      heading: '6. Account Termination and Content Access',
      points: [
        'Upon account termination, the license granted to Read-it to sell or distribute new copies of Writer content shall end.',
        'However, a perpetual, non-exclusive license remains solely for maintaining access for users who previously purchased or unlocked the content.',
        'Read-it may retain limited copies of content for legal, archival, or user access purposes.',
      ],
    },
  ],
};

const GENERAL_PROVISIONS = {
  heading: '7. General Provisions (Applicable to All Users)',
  points: [
    'Read-it reserves the right to update or modify these Terms and Conditions at any time.',
    'Continued use of the App after changes constitutes acceptance of the updated terms.',
    'These Terms are intended for academic and system-level governance purposes within the Read-it project.',
  ],
};

export default function TermsBottomSheet({
  visible,
  onClose,
  userRole,
}: TermsBottomSheetProps) {
  const terms = userRole === 'reader' ? READER_TERMS : WRITER_TERMS;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.bottomSheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{terms.title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.white} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {terms.sections.map((section, index) => (
              <View key={index} style={styles.section}>
                <Text style={styles.sectionHeading}>{section.heading}</Text>
                {section.prefix && (
                  <Text style={styles.prefixText}>{section.prefix}</Text>
                )}
                {section.points.map((point, pointIndex) => (
                  <View key={pointIndex} style={styles.bulletPoint}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.pointText}>{point}</Text>
                  </View>
                ))}
              </View>
            ))}

            {/* General Provisions */}
            <View style={styles.section}>
              <Text style={styles.sectionHeading}>
                {GENERAL_PROVISIONS.heading}
              </Text>
              {GENERAL_PROVISIONS.points.map((point, pointIndex) => (
                <View key={pointIndex} style={styles.bulletPoint}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.pointText}>{point}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  bottomSheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: Dimensions.get('window').height * 0.85,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#555',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    flex: 1,
    marginRight: 16,
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 12,
  },
  prefixText: {
    fontSize: 14,
    color: colors.white,
    marginBottom: 8,
    fontWeight: '500',
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 10,
    paddingLeft: 8,
  },
  bullet: {
    fontSize: 14,
    color: colors.white,
    marginRight: 10,
    marginTop: 2,
  },
  pointText: {
    flex: 1,
    fontSize: 14,
    color: colors.textGray,
    lineHeight: 20,
  },
});
