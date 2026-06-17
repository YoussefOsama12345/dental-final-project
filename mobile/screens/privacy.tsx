import Header from '@/components/Header';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.xs,
      paddingBottom: 32,
    },
    introContainer: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.screenPadding,
      marginTop: spacing.sectionGap,
      marginBottom: 8,
    },
    introText: {
      ...typography.caption,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
      marginBottom: 12,
    },
    introDescription: {
      ...typography.body,
      lineHeight: 20,
      color: c.textPrimary,
    },
    sectionContainer: {
      marginTop: spacing.sectionGap,
    },
    sectionTitle: {
      ...typography.label,
      color: c.textSecondary,
      marginBottom: spacing.xs,
      marginStart: 4,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    optionsCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      paddingVertical: 8,
    },
    privacyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      marginBottom: 8,
    },
    lastPrivacyItem: {
      borderBottomWidth: 0,
    },
    privacyTitle: {
      flex: 1,
      ...typography.bodyLarge,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
      paddingEnd: 12,
    },
    arrowDown: {
      width: 16,
      height: 16,
    },
    arrowDownRotated: {
      transform: [{ rotate: '180deg' }],
    },
    privacyContentContainer: {
      paddingHorizontal: spacing.md,
      paddingBottom: 14,
      marginBottom: 8,
    },
    privacyContent: {
      ...typography.body,
      color: c.textSecondary,
      lineHeight: 20,
    },
    privacyDivider: {
      height: 1,
      backgroundColor: c.borderLight,
      marginHorizontal: spacing.md,
      marginVertical: 8,
    },
  });

const Privacy = () => {
  const [expandedItems, setExpandedItems] = useState<{ [key: number]: boolean }>({});
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const privacySections = [
    {
      title: 'Information We Collect',
      content:
        'We collect information that you provide directly to us, such as when you create an account, book an appointment, or contact us for support. This may include your name, email address, phone number, medical history, and other personal information necessary to provide our services.',
    },
    {
      title: 'How We Use Your Information',
      content:
        'We use the information we collect to provide, maintain, and improve our services, process your appointments, communicate with you, and comply with legal obligations. We do not sell your personal information to third parties.',
    },
    {
      title: 'Data Security',
      content:
        'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the internet is 100% secure.',
    },
    {
      title: 'Your Rights',
      content:
        'You have the right to access, update, or delete your personal information at any time. You can also opt-out of certain communications and data processing activities through your account settings.',
    },
    {
      title: 'Cookies and Tracking',
      content:
        'We use cookies and similar tracking technologies to track activity on our app and hold certain information. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.',
    },
    {
      title: 'Third-Party Services',
      content:
        'Our app may contain links to third-party websites or services that are not owned or controlled by us. We are not responsible for the privacy practices of these third-party services.',
    },
    {
      title: 'Changes to This Policy',
      content:
        'We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.',
    },
    {
      title: 'Contact Us',
      content:
        'If you have any questions about this Privacy Policy, please contact us at privacy@denai.com or through the contact information provided in the app.',
    },
  ];

  const toggleSection = (index: number) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <View style={styles.container}>
      <Header title={t('privacy.title')} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.introContainer}>
          <Text style={styles.introText}>
            {t('privacy.lastUpdated')}:{' '}
            {new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
          <Text style={styles.introDescription}>
            Your privacy is important to us. This Privacy Policy explains how we collect, use,
            disclose, and safeguard your information when you use our application.
          </Text>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('privacy.title')}</Text>
          <View style={styles.optionsCard}>
            {privacySections.map((item, index) => (
              <View key={index}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[
                    styles.privacyItem,
                    index === privacySections.length - 1 && styles.lastPrivacyItem,
                  ]}
                  onPress={() => toggleSection(index)}
                >
                  <Text style={styles.privacyTitle}>{item.title}</Text>
                  <MaskedView
                    maskElement={
                      <Image
                        source={require('../assets/images/arrow-down2.png')}
                        style={[styles.arrowDown, expandedItems[index] && styles.arrowDownRotated]}
                        resizeMode="contain"
                      />
                    }
                  >
                    <LinearGradient
                      colors={['#0EA5E9', '#10B981']}
                      start={{ x: 0.5, y: 0 }}
                      end={{ x: 0.5, y: 1 }}
                    >
                      <Image
                        source={require('../assets/images/arrow-down2.png')}
                        style={[
                          styles.arrowDown,
                          { opacity: 0 },
                          expandedItems[index] && styles.arrowDownRotated,
                        ]}
                        resizeMode="contain"
                      />
                    </LinearGradient>
                  </MaskedView>
                </TouchableOpacity>
                {expandedItems[index] && (
                  <View style={styles.privacyContentContainer}>
                    <Text style={styles.privacyContent}>{item.content}</Text>
                  </View>
                )}
                {index < privacySections.length - 1 && <View style={styles.privacyDivider} />}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default Privacy;
