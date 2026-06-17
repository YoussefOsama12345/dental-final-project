import Header from '@/components/Header';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
    faqItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      marginBottom: 8,
    },
    lastFaqItem: {
      borderBottomWidth: 0,
    },
    faqQuestion: {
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
    faqAnswerContainer: {
      paddingHorizontal: spacing.md,
      paddingBottom: 14,
      marginBottom: 8,
    },
    faqAnswer: {
      ...typography.body,
      color: c.textSecondary,
      lineHeight: 20,
    },
    faqDivider: {
      height: 1,
      backgroundColor: c.borderLight,
      marginHorizontal: spacing.md,
      marginVertical: 8,
    },
    contactItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
      marginBottom: 8,
    },
    lastContactItem: {
      borderBottomWidth: 0,
    },
    contactIcon: {
      width: 24,
      height: 24,
      marginEnd: 12,
    },
    contactTextContainer: {
      flex: 1,
      paddingStart: 10,
    },
    contactText: {
      ...typography.bodyLarge,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
      marginBottom: 4,
    },
    contactValue: {
      ...typography.body,
      color: c.textSecondary,
    },
    arrowRight: {
      width: 16,
      height: 16,
    },
  });

const HelpSupport = () => {
  const navigation = useNavigation();
  const [expandedItems, setExpandedItems] = useState<{ [key: number]: boolean }>({});
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const faqItems = [
    {
      question: t('doctors.bookAppointment'),
      answer: t('appointments.notesPlaceholder'),
    },
    {
      question: t('appointments.cancelAppointment'),
      answer: t('appointments.cancelMessage'),
    },
    {
      question: t('editProfile.title'),
      answer: t('editProfile.saveChanges'),
    },
    {
      question: t('security.changePassword'),
      answer: t('security.updatePassword'),
    },
    {
      question: t('help.contactUs'),
      answer: t('help.messagePlaceholder'),
    },
  ];

  const contactOptions = [
    {
      icon: require('../assets/images/message.png'),
      text: t('help.email'),
      value: 'support@denai.com',
      onPress: () => Linking.openURL('mailto:support@denai.com').catch(() => {}),
    },
    {
      icon: require('../assets/images/bell.png'),
      text: t('help.phone'),
      value: '+1 (555) 123-4567',
      onPress: () => Linking.openURL('tel:+15551234567').catch(() => {}),
    },
    {
      icon: require('../assets/images/help.png'),
      text: t('help.chatSupport'),
      value: '24/7',
      onPress: () => (navigation as any).navigate('TechnicalSupport'),
    },
  ];

  const toggleFAQ = (index: number) => {
    setExpandedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <View style={styles.container}>
      <Header title={t('help.title')} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('help.faq')}</Text>
          <View style={styles.optionsCard}>
            {faqItems.map((item, index) => (
              <View key={index}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={[styles.faqItem, index === faqItems.length - 1 && styles.lastFaqItem]}
                  onPress={() => toggleFAQ(index)}
                >
                  <Text style={styles.faqQuestion}>{item.question}</Text>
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
                  <View style={styles.faqAnswerContainer}>
                    <Text style={styles.faqAnswer}>{item.answer}</Text>
                  </View>
                )}
                {index < faqItems.length - 1 && <View style={styles.faqDivider} />}
              </View>
            ))}
          </View>
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{t('help.contactUs')}</Text>
          <View style={styles.optionsCard}>
            {contactOptions.map((item, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.7}
                onPress={item.onPress}
                style={[
                  styles.contactItem,
                  index === contactOptions.length - 1 && styles.lastContactItem,
                ]}
              >
                <MaskedView
                  maskElement={
                    <Image source={item.icon} style={styles.contactIcon} resizeMode="contain" />
                  }
                >
                  <LinearGradient
                    colors={['#0EA5E9', '#10B981']}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                  >
                    <Image
                      source={item.icon}
                      style={[styles.contactIcon, { opacity: 0 }]}
                      resizeMode="contain"
                    />
                  </LinearGradient>
                </MaskedView>
                <View style={styles.contactTextContainer}>
                  <Text style={styles.contactText}>{item.text}</Text>
                  <Text style={styles.contactValue}>{item.value}</Text>
                </View>
                <MaskedView
                  maskElement={
                    <Image
                      source={require('../assets/images/arrow-right2.png')}
                      style={styles.arrowRight}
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
                      source={require('../assets/images/arrow-right2.png')}
                      style={[styles.arrowRight, { opacity: 0 }]}
                      resizeMode="contain"
                    />
                  </LinearGradient>
                </MaskedView>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default HelpSupport;
