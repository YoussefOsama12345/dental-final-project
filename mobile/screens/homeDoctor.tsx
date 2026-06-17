import GradientText from '@/components/GradientText';
import HomeHeader from '@/components/HomeHeader';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import {
  formatDate,
  getRelativeTime,
  getInitials,
  getCommunicationIcon,
  getAvatarColor,
} from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingHorizontal: spacing.screenPadding,
    },
    headerLeft: {
      flex: 1,
    },
    notificationButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: c.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 50,
      borderWidth: 1,
      borderColor: c.border,
    },
    notificationDot: {
      position: 'absolute',
      top: 10,
      right: 11,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: c.error,
      borderWidth: 1.5,
      borderColor: c.surface,
    },
    statsRow: {
      flexDirection: 'row',
      paddingHorizontal: spacing.screenPadding,
      marginTop: spacing.xxl,
      gap: spacing.sm,
    },
    statCard: {
      flex: 1,
      backgroundColor: c.surface,
      borderRadius: 14,
      paddingVertical: spacing.md,
      alignItems: 'center',
      shadowColor: c.black,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
    },
    statIconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    statValue: {
      ...typography.h4,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
    },
    statLabel: {
      ...typography.caption,
      color: c.textSecondary,
      marginTop: 2,
    },
    promoCard: {
      marginHorizontal: spacing.screenPadding,
      marginTop: spacing.xxl,
      borderRadius: spacing.cardRadius,
      padding: spacing.xl,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
    },
    promoContent: {
      flex: 1,
      marginRight: spacing.lg,
    },
    promoTitle: {
      ...typography.h3,
      color: c.textOnBrand,
      fontFamily: fontFamily.bold,
    },
    promoDescription: {
      ...typography.bodySmall,
      color: 'rgba(255,255,255,0.85)',
      marginTop: spacing.xs,
      lineHeight: 18,
    },
    promoButton: {
      marginTop: spacing.lg,
      backgroundColor: c.surface,
      paddingVertical: 10,
      paddingHorizontal: spacing.lg,
      borderRadius: spacing.pillRadius,
      alignSelf: 'flex-start',
    },
    promoButtonText: {
      ...typography.label,
    },
    promoIllustration: {
      width: 100,
      height: 100,
      justifyContent: 'center',
      alignItems: 'center',
    },
    illustrationBg: {
      width: 100,
      height: 100,
      borderRadius: 50,
      justifyContent: 'center',
      alignItems: 'center',
    },
    section: {
      marginTop: spacing.sectionGap,
      paddingHorizontal: spacing.screenPadding,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    seeAllText: {
      ...typography.label,
    },
    emptyCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      paddingVertical: spacing.xxxl,
      alignItems: 'center',
      gap: spacing.sm,
    },
    emptyText: {
      ...typography.body,
      color: c.textTertiary,
    },
    appointmentCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.md,
    },
    appointmentTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    appointmentInfo: {
      flex: 1,
      marginRight: spacing.md,
    },
    appointmentPatient: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
      marginBottom: spacing.sm,
    },
    appointmentDateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    appointmentDate: {
      ...typography.bodySmall,
      color: c.textSecondary,
      marginRight: spacing.sm,
    },
    appointmentTime: {
      ...typography.bodySmall,
      color: c.textSecondary,
    },
    appointmentActions: {
      alignItems: 'flex-end',
      gap: spacing.sm,
    },
    commIconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: '#EBF5FF',
      justifyContent: 'center',
      alignItems: 'center',
    },
    statusBadge: {
      backgroundColor: '#ECFDF5',
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: spacing.pillRadius,
    },
    statusText: {
      ...typography.caption,
      color: c.success,
      fontFamily: fontFamily.semiBold,
      textTransform: 'capitalize',
    },
    reviewCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.md,
    },
    reviewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    reviewAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    reviewAvatarText: {
      ...typography.label,
      color: c.textOnBrand,
      fontFamily: fontFamily.bold,
      fontSize: 14,
    },
    reviewMeta: {
      flex: 1,
      marginLeft: spacing.md,
    },
    reviewName: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    starsRow: {
      flexDirection: 'row',
      marginTop: 2,
      gap: 2,
    },
    starFilled: {
      opacity: 1,
    },
    reviewTime: {
      ...typography.caption,
      color: c.textTertiary,
    },
    reviewFeedback: {
      ...typography.body,
      color: c.textSecondary,
      marginTop: spacing.sm,
      lineHeight: 20,
    },
    bottomSpacer: {
      height: 120,
    },
  });

const HomeDoctor = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const {
    myProfile,
    myAppointments,
    myReviews,
    doctorStats,
    isLoadingMyProfile,
    isLoadingAppointments,
    isLoadingReviews,
    fetchMyProfile,
    fetchAllDoctorAppointments,
    fetchMyReviews,
    computeStats,
  } = useDoctorStore();

  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const loadData = useCallback(async () => {
    await Promise.all([fetchMyProfile(), fetchAllDoctorAppointments(), fetchMyReviews()]);
    computeStats();
  }, [fetchMyProfile, fetchAllDoctorAppointments, fetchMyReviews, computeStats]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const isLoading = isLoadingMyProfile || isLoadingAppointments || isLoadingReviews;
  const hasUpcoming = myAppointments.upcoming.length > 0;
  const upcomingSlice = myAppointments.upcoming.slice(0, 3);
  const reviewsSlice = myReviews.slice(0, 2);

  const userName = user?.first_name ? `Dr. ${user.first_name}` : 'Doctor';
  const avatarUri = user?.profile_picture_url;

  const statsData = [
    {
      icon: 'users' as const,
      value: String(doctorStats.totalPatients),
      label: t('doctorFlow.patients'),
    },
    {
      icon: 'award' as const,
      value: myProfile?.years_of_experience != null ? String(myProfile.years_of_experience) : 'N/A',
      label: t('doctors.experience'),
    },
    {
      icon: 'star' as const,
      value: doctorStats.avgRating > 0 ? String(doctorStats.avgRating) : '0',
      label: t('doctors.rating'),
    },
    {
      icon: 'message-circle' as const,
      value: String(doctorStats.totalReviews),
      label: t('common.reviews'),
    },
  ];

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand}
          colors={[colors.brand, colors.brandAccent]}
        />
      }
    >
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <HomeHeader
            userName={userName}
            avatarImage={avatarUri ? { uri: avatarUri } : undefined}
            onAvatarPress={() => navigation.getParent()?.navigate('profile')}
          />
        </View>
        <Pressable
          style={styles.notificationButton}
          onPress={() => navigation.navigate('DoctorNotifications')}
        >
          <Feather name="bell" size={22} color={colors.textPrimary} />
          {hasUpcoming && <View style={styles.notificationDot} />}
        </Pressable>
      </View>

      <Animated.View entering={FadeInDown.duration(450)} style={styles.statsRow}>
        {statsData.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <LinearGradient
              colors={[...colors.gradientBrand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statIconCircle}
            >
              <Feather name={stat.icon} size={20} color={colors.white} />
            </LinearGradient>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </Animated.View>

      <AnimatedLinearGradient
        entering={FadeInDown.delay(120).duration(450)}
        colors={[...colors.gradientBrand]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.promoCard}
      >
        <View style={styles.promoContent}>
          <Text style={styles.promoTitle}>{t('doctorFlow.reports')}</Text>
          <Text style={styles.promoDescription}>
            Review AI-generated dental scan reports and provide diagnosis for your patients.
          </Text>
          <Pressable
            style={styles.promoButton}
            onPress={() => navigation.getParent()?.navigate('reports')}
          >
            <GradientText style={styles.promoButtonText}>{t('doctorFlow.reports')}</GradientText>
          </Pressable>
        </View>
        <View style={styles.promoIllustration}>
          <LinearGradient
            colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
            style={styles.illustrationBg}
          >
            <Feather name="clipboard" size={60} color={colors.white} />
          </LinearGradient>
        </View>
      </AnimatedLinearGradient>

      <Animated.View entering={FadeInDown.delay(220).duration(450)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('doctorFlow.upcomingAppointments')}</Text>
          <Pressable onPress={() => navigation.getParent()?.navigate('appointments')}>
            <GradientText style={styles.seeAllText}>{t('common.seeAll')}</GradientText>
          </Pressable>
        </View>

        {upcomingSlice.length === 0 && (
          <View style={styles.emptyCard}>
            <Feather name="calendar" size={32} color={colors.textTertiary} />
            <Text style={styles.emptyText}>{t('doctorFlow.noAppointments')}</Text>
          </View>
        )}

        {upcomingSlice.map((appointment) => (
          <Pressable
            key={appointment.id}
            style={styles.appointmentCard}
            onPress={() => navigation.navigate('DoctorAppointmentDetails', { appointment })}
          >
            <View style={styles.appointmentTop}>
              <View style={styles.appointmentInfo}>
                <Text style={styles.appointmentPatient}>
                  {appointment.notes || `Patient #${appointment.patient}`}
                </Text>
                <View style={styles.appointmentDateRow}>
                  <Feather name="calendar" size={14} color={colors.textSecondary} />
                  <Text style={styles.appointmentDate}>{formatDate(appointment.date)}</Text>
                  <Feather name="clock" size={14} color={colors.textSecondary} />
                  <Text style={styles.appointmentTime}>{appointment.time}</Text>
                </View>
              </View>
              <View style={styles.appointmentActions}>
                <View style={styles.commIconCircle}>
                  <Feather
                    name={getCommunicationIcon(appointment.way_of_communication)}
                    size={16}
                    color={colors.brand}
                  />
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{appointment.status}</Text>
                </View>
              </View>
            </View>
          </Pressable>
        ))}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).duration(450)} style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('doctorFlow.reviews')}</Text>
          <Pressable onPress={() => navigation.getParent()?.navigate('reviews')}>
            <GradientText style={styles.seeAllText}>{t('common.seeAll')}</GradientText>
          </Pressable>
        </View>

        {reviewsSlice.length === 0 && (
          <View style={styles.emptyCard}>
            <Feather name="star" size={32} color={colors.textTertiary} />
            <Text style={styles.emptyText}>{t('doctorFlow.noReviews')}</Text>
          </View>
        )}

        {reviewsSlice.map((review) => {
          const avatarBg = getAvatarColor(review.patient_name || 'U');
          const initials = getInitials(review.patient_name || 'UN');

          return (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={[styles.reviewAvatar, { backgroundColor: avatarBg }]}>
                  <Text style={styles.reviewAvatarText}>{initials}</Text>
                </View>
                <View style={styles.reviewMeta}>
                  <Text style={styles.reviewName}>{review.patient_name}</Text>
                  <View style={styles.starsRow}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Feather
                        key={i}
                        name="star"
                        size={14}
                        color={i < review.rating ? '#F59E0B' : colors.border}
                        style={i < review.rating ? styles.starFilled : undefined}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewTime}>{getRelativeTime(review.created_at)}</Text>
              </View>
              {review.feedback ? (
                <Text style={styles.reviewFeedback} numberOfLines={2}>
                  {review.feedback}
                </Text>
              ) : null}
            </View>
          );
        })}
      </Animated.View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

export default HomeDoctor;
