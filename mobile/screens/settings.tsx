import Header from '@/components/Header';
import { useLanguageStore } from '@/store/languageStore';
import { useThemeStore } from '@/store/themeStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles, useThemeColors } from '@/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  I18nManager,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const SETTINGS_STORAGE_KEY = '@dentai:settings';

interface SettingsState {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  appointmentReminders: boolean;
}

const DEFAULT_SETTINGS: SettingsState = {
  pushNotifications: true,
  emailNotifications: true,
  smsNotifications: false,
  appointmentReminders: true,
};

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
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    lastMenuItem: {
      borderBottomWidth: 0,
    },
    menuIconContainer: {
      width: 24,
      height: 24,
      marginEnd: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    menuText: {
      flex: 1,
      ...typography.bodyLarge,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
    },
    menuValue: {
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
      marginEnd: 8,
    },
    arrowRight: {
      width: 16,
      height: 16,
      transform: I18nManager.isRTL ? [{ scaleX: -1 }] : [],
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      width: '80%',
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xl,
    },
    modalTitle: {
      ...typography.h4,
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    langOption: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    langOptionLast: {
      borderBottomWidth: 0,
    },
    langOptionText: {
      flex: 1,
      ...typography.bodyLarge,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
    },
    langCheckmark: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: c.brand,
      alignItems: 'center',
      justifyContent: 'center',
    },
    langCheckmarkSelected: {
      backgroundColor: c.brand,
    },
  });

const Settings = () => {
  const navigation = useNavigation<any>();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { mode, toggle } = useThemeStore();
  const { language, setLanguage } = useLanguageStore();
  const { t } = useTranslation();
  const isDark = mode === 'dark';

  const [showLangModal, setShowLangModal] = useState(false);

  const [pushNotifications, setPushNotificationsState] = useState(
    DEFAULT_SETTINGS.pushNotifications
  );
  const [emailNotifications, setEmailNotificationsState] = useState(
    DEFAULT_SETTINGS.emailNotifications
  );
  const [smsNotifications, setSmsNotificationsState] = useState(DEFAULT_SETTINGS.smsNotifications);
  const [appointmentReminders, setAppointmentRemindersState] = useState(
    DEFAULT_SETTINGS.appointmentReminders
  );

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_STORAGE_KEY)
      .then((json) => {
        if (json) {
          const saved: Partial<SettingsState> = JSON.parse(json);
          if (saved.pushNotifications !== undefined)
            setPushNotificationsState(saved.pushNotifications);
          if (saved.emailNotifications !== undefined)
            setEmailNotificationsState(saved.emailNotifications);
          if (saved.smsNotifications !== undefined)
            setSmsNotificationsState(saved.smsNotifications);
          if (saved.appointmentReminders !== undefined)
            setAppointmentRemindersState(saved.appointmentReminders);
        }
      })
      .catch(() => {});
  }, []);

  const saveSettings = useCallback(
    (patch: Partial<SettingsState>) => {
      const next: SettingsState = {
        pushNotifications,
        emailNotifications,
        smsNotifications,
        appointmentReminders,
        ...patch,
      };
      AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    },
    [pushNotifications, emailNotifications, smsNotifications, appointmentReminders]
  );

  const setPushNotifications = (val: boolean) => {
    setPushNotificationsState(val);
    saveSettings({ pushNotifications: val });
  };
  const setEmailNotifications = (val: boolean) => {
    setEmailNotificationsState(val);
    saveSettings({ emailNotifications: val });
  };
  const setSmsNotifications = (val: boolean) => {
    setSmsNotificationsState(val);
    saveSettings({ smsNotifications: val });
  };
  const setAppointmentReminders = (val: boolean) => {
    setAppointmentRemindersState(val);
    saveSettings({ appointmentReminders: val });
  };

  const handleSelectLanguage = (lang: 'en' | 'ar') => {
    setShowLangModal(false);
    if (lang === language) return;
    Alert.alert(t('settings.languageChanged'), t('settings.languageChangeRestart'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.ok'),
        onPress: () => setLanguage(lang),
      },
    ]);
  };

  const currentLangLabel = language === 'ar' ? t('settings.arabic') : t('settings.english');

  const settingsSections = [
    {
      title: t('settings.notifications'),
      items: [
        {
          icon: 'notifications-outline' as const,
          text: t('settings.pushNotifications'),
          hasToggle: true,
          value: pushNotifications,
          onToggle: setPushNotifications,
        },
        {
          icon: 'mail-outline' as const,
          text: t('settings.emailNotifications'),
          hasToggle: true,
          value: emailNotifications,
          onToggle: setEmailNotifications,
        },
        {
          icon: 'chatbubble-outline' as const,
          text: t('settings.smsNotifications'),
          hasToggle: true,
          value: smsNotifications,
          onToggle: setSmsNotifications,
        },
        {
          icon: 'calendar-outline' as const,
          text: t('settings.appointmentReminders'),
          hasToggle: true,
          value: appointmentReminders,
          onToggle: setAppointmentReminders,
        },
      ],
    },
    {
      title: t('settings.preferences'),
      items: [
        {
          icon: 'moon-outline' as const,
          text: t('settings.darkMode'),
          hasToggle: true,
          value: isDark,
          onToggle: (_val: boolean) => toggle(),
          key: 'darkMode',
        },
        {
          icon: 'language-outline' as const,
          text: t('settings.language'),
          hasToggle: false,
          value: currentLangLabel,
          key: 'language',
        },
      ],
    },
    {
      title: t('settings.about'),
      items: [
        {
          icon: 'document-text-outline' as const,
          text: t('settings.termsAndConditions'),
          hasToggle: false,
          key: 'terms',
        },
        {
          icon: 'information-circle-outline' as const,
          text: t('settings.appVersion'),
          hasToggle: false,
          value: '1.0.0',
          key: 'version',
        },
      ],
    },
  ];

  const renderIcon = (icon: string, isRed?: boolean) => {
    if (isRed) {
      return (
        <View style={styles.menuIconContainer}>
          <Ionicons name={icon as any} size={22} color={colors.error} />
        </View>
      );
    }
    return (
      <MaskedView
        maskElement={
          <View style={styles.menuIconContainer}>
            <Ionicons name={icon as any} size={22} color="#000" />
          </View>
        }
      >
        <LinearGradient
          colors={['#0EA5E9', '#10B981']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        >
          <View style={[styles.menuIconContainer, { opacity: 0 }]}>
            <Ionicons name={icon as any} size={22} color="#000" />
          </View>
        </LinearGradient>
      </MaskedView>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('settings.title')} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.optionsCard}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  activeOpacity={0.7}
                  style={[
                    styles.menuItem,
                    itemIndex === section.items.length - 1 && styles.lastMenuItem,
                  ]}
                  onPress={() => {
                    if ((item as any).key === 'language') {
                      setShowLangModal(true);
                      return;
                    }
                    if (!item.hasToggle && (item as any).key === 'terms') {
                      navigation.navigate('Privacy');
                    }
                  }}
                >
                  {renderIcon(item.icon)}
                  <Text style={styles.menuText}>{item.text}</Text>
                  {item.value && !item.hasToggle && (
                    <Text style={styles.menuValue}>{item.value}</Text>
                  )}
                  {item.hasToggle ? (
                    <Switch
                      value={item.value as boolean}
                      onValueChange={(val) => {
                        if ('onToggle' in item) {
                          (item as any).onToggle(val);
                        }
                      }}
                      trackColor={{ false: colors.border, true: colors.success }}
                      thumbColor={colors.white}
                      ios_backgroundColor={colors.border}
                    />
                  ) : (
                    !item.value && (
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
                    )
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal
        visible={showLangModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLangModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowLangModal(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>{t('settings.languageTitle')}</Text>

            {(['en', 'ar'] as const).map((lang, idx, arr) => (
              <TouchableOpacity
                key={lang}
                style={[styles.langOption, idx === arr.length - 1 && styles.langOptionLast]}
                onPress={() => handleSelectLanguage(lang)}
                activeOpacity={0.7}
              >
                <Text style={styles.langOptionText}>
                  {lang === 'en' ? t('settings.english') : t('settings.arabic')}
                </Text>
                <View
                  style={[styles.langCheckmark, language === lang && styles.langCheckmarkSelected]}
                >
                  {language === lang && <Ionicons name="checkmark" size={13} color="#fff" />}
                </View>
              </TouchableOpacity>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default Settings;
