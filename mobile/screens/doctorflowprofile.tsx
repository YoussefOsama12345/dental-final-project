import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type MenuItem = {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  route: string;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    gradientHeader: {
      height: 200,
    },
    profileSection: {
      alignItems: 'center',
      marginTop: -60,
      paddingBottom: spacing.xxl,
    },
    avatarWrapper: {
      width: 120,
      height: 120,
      borderRadius: 60,
      borderWidth: 4,
      borderColor: c.surface,
      overflow: 'hidden',
      backgroundColor: c.surface,
      elevation: 4,
      shadowColor: c.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      marginBottom: spacing.lg,
    },
    profileImage: {
      width: '100%',
      height: '100%',
    },
    profileImagePlaceholder: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    doctorName: {
      ...typography.h2,
      color: c.textPrimary,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    specialtyBadge: {
      borderRadius: spacing.pillRadius,
      overflow: 'hidden',
    },
    specialtyBorder: {
      borderRadius: spacing.pillRadius,
      padding: 1.5,
    },
    specialtyInner: {
      backgroundColor: c.surface,
      borderRadius: spacing.pillRadius,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xs + 2,
    },
    specialtyText: {
      ...typography.label,
      color: c.brand,
    },
    contentArea: {
      paddingHorizontal: spacing.screenPadding,
    },
    statsCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.xl,
      alignItems: 'center',
      marginBottom: spacing.sectionGap,
      elevation: 2,
      shadowColor: c.black,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
    },
    statNumber: {
      fontFamily: fontFamily.bold,
      fontSize: 20,
      lineHeight: 28,
      color: c.brand,
      marginBottom: spacing.xs,
    },
    statLabel: {
      ...typography.caption,
      color: c.textSecondary,
    },
    statDivider: {
      width: 1,
      height: 36,
      backgroundColor: c.borderLight,
    },
    section: {
      marginBottom: spacing.sectionGap,
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.sm,
    },
    sectionBody: {
      ...typography.body,
      color: c.textSecondary,
    },
    menuCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      overflow: 'hidden',
      marginBottom: spacing.sectionGap,
    },
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.cardPadding,
    },
    menuRowPressed: {
      backgroundColor: c.backgroundSecondary,
    },
    menuRowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    menuIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: c.backgroundSecondary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    menuLabel: {
      ...typography.bodyLarge,
      color: c.textPrimary,
      flex: 1,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.lg,
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    logoutButtonPressed: {
      opacity: 0.7,
    },
    logoutText: {
      ...typography.button,
      color: c.error,
    },
    bottomSpacer: {
      height: 120,
    },
  });

const DoctorFlowProfile = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { logout } = useAuthStore();
  const {
    myProfile,
    myReviews,
    doctorStats,
    isLoadingMyProfile,
    fetchMyProfile,
    fetchMyReviews,
    computeStats,
    clearDoctorData,
  } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const MENU_ITEMS: MenuItem[] = [
    { icon: 'edit', label: t('doctorFlow.editProfile'), route: 'DoctorEditProfile' },
    { icon: 'image', label: t('doctorFlow.gallery'), route: 'DoctorGallery' },
    { icon: 'calendar', label: t('doctorFlow.schedule'), route: 'DoctorSchedule' },
    { icon: 'bar-chart-2', label: t('doctorFlow.statistics'), route: 'DoctorStatistics' },
    { icon: 'settings', label: t('settings.title'), route: 'Settings' },
    { icon: 'shield', label: t('security.title'), route: 'Security' },
    { icon: 'help-circle', label: t('help.title'), route: 'HelpSupport' },
    { icon: 'lock', label: t('privacy.title'), route: 'Privacy' },
  ];

  useEffect(() => {
    fetchMyProfile().catch(() => {});
    fetchMyReviews().catch(() => {});
  }, [fetchMyProfile, fetchMyReviews]);

  useEffect(() => {
    if (myProfile && myReviews.length >= 0) {
      computeStats();
    }
  }, [myProfile, myReviews, computeStats]);

  const handleMenuPress = useCallback(
    (route: string) => {
      navigation.navigate(route);
    },
    [navigation]
  );

  const handleLogout = useCallback(() => {
    Alert.alert(t('auth.logoutConfirmTitle'), t('auth.logoutConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.logout'),
        style: 'destructive',
        onPress: async () => {
          clearDoctorData();
          await logout();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  }, [logout, clearDoctorData, navigation, t]);

  const displayName = myProfile
    ? `Dr. ${myProfile.dentist_first_name} ${myProfile.dentist_last_name}`
    : 'Doctor';

  const specialty = myProfile?.specialty || 'Dentist';
  const aboutMe = myProfile?.about_me || '';
  const yearsExp = myProfile?.years_of_experience || 0;
  const profileImageUrl = myProfile?.profile_image_url ?? myProfile?.profile_image;

  if (isLoadingMyProfile && !myProfile) {
    return (
      <View style={styles.container}>
        <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <LinearGradient
          colors={['#0095CF', '#04CF9E'] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradientHeader, { paddingTop: insets.top + spacing.xxl }]}
        />

        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            {profileImageUrl ? (
              <Image source={{ uri: profileImageUrl }} style={styles.profileImage} />
            ) : (
              <LinearGradient
                colors={['#0095CF', '#04CF9E'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.profileImagePlaceholder}
              >
                <Feather name="user" size={48} color={colors.white} />
              </LinearGradient>
            )}
          </View>
          <Text style={styles.doctorName}>{displayName}</Text>
          <View style={styles.specialtyBadge}>
            <LinearGradient
              colors={['#0095CF', '#04CF9E'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.specialtyBorder}
            >
              <View style={styles.specialtyInner}>
                <Text style={styles.specialtyText}>{specialty}</Text>
              </View>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.contentArea}>
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{doctorStats.totalPatients}</Text>
              <Text style={styles.statLabel}>{t('doctorFlow.patients')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{yearsExp}+</Text>
              <Text style={styles.statLabel}>{t('doctors.experience')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{doctorStats.avgRating.toFixed(1)}</Text>
              <Text style={styles.statLabel}>{t('doctors.rating')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{doctorStats.totalReviews}</Text>
              <Text style={styles.statLabel}>{t('doctorFlow.reviews')}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Me</Text>
            <Text style={styles.sectionBody}>
              {aboutMe || 'Add your bio to let patients know about you.'}
            </Text>
          </View>

          <View style={styles.menuCard}>
            {MENU_ITEMS.map((item, index) => (
              <Pressable
                key={item.route}
                onPress={() => handleMenuPress(item.route)}
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed && styles.menuRowPressed,
                  index < MENU_ITEMS.length - 1 && styles.menuRowBorder,
                ]}
              >
                <View style={styles.menuIconContainer}>
                  <Feather name={item.icon} size={20} color={colors.textSecondary} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Feather name="chevron-right" size={20} color={colors.textTertiary} />
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutButtonPressed]}
          >
            <Feather name="log-out" size={20} color={colors.error} />
            <Text style={styles.logoutText}>{t('common.logout')}</Text>
          </Pressable>

          <View style={styles.bottomSpacer} />
        </View>
      </ScrollView>
    </View>
  );
};

export default DoctorFlowProfile;
