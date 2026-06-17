import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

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
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.lg,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.md,
      marginBottom: spacing.sectionGap,
    },
    statCard: {
      width: '47.5%',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      alignItems: 'center',
    },
    statIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    statValue: {
      ...typography.h2,
      color: c.textPrimary,
      fontFamily: fontFamily.bold,
    },
    statLabel: {
      ...typography.caption,
      color: c.textSecondary,
      marginTop: 4,
      textAlign: 'center',
    },
    sectionCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
      marginBottom: spacing.lg,
    },
    breakdownRow: {
      marginBottom: spacing.lg,
    },
    breakdownLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    breakdownDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      marginRight: spacing.sm,
    },
    breakdownLabel: {
      ...typography.body,
      color: c.textPrimary,
      flex: 1,
    },
    breakdownCount: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    barBackground: {
      height: 8,
      backgroundColor: c.borderLight,
      borderRadius: 4,
      overflow: 'hidden',
    },
    barFill: {
      height: 8,
      borderRadius: 4,
      minWidth: 4,
    },
    barFillGradient: {
      height: 8,
      borderRadius: 4,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingValue: {
      ...typography.display,
      color: c.textPrimary,
      fontFamily: fontFamily.bold,
      marginRight: spacing.lg,
    },
    starsContainer: {
      flex: 1,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 4,
      marginBottom: spacing.xs,
    },
    reviewCountText: {
      ...typography.bodySmall,
      color: c.textTertiary,
    },
    commRow: {
      marginBottom: spacing.lg,
    },
    commLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    commIconCircle: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#EBF5FF',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.sm,
    },
    commLabel: {
      ...typography.body,
      color: c.textPrimary,
      flex: 1,
    },
    commCount: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
  });

const DoctorStatistics = () => {
  const { t } = useTranslation();
  const {
    myAppointments,
    doctorStats,
    isLoadingAppointments,
    isLoadingReviews,
    fetchAllDoctorAppointments,
    fetchMyReviews,
    computeStats,
  } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    Promise.all([fetchAllDoctorAppointments(), fetchMyReviews()]).then(() => {
      computeStats();
    });
  }, [fetchAllDoctorAppointments, fetchMyReviews, computeStats]);

  const totalAppointments =
    myAppointments.upcoming.length +
    myAppointments.completed.length +
    myAppointments.cancelled.length;

  const statusBreakdown = useMemo(
    () => [
      {
        label: t('appointments.upcoming'),
        count: myAppointments.upcoming.length,
        color: '#0284C7',
        bg: '#E0F2FE',
      },
      {
        label: t('appointments.completed'),
        count: myAppointments.completed.length,
        color: '#047857',
        bg: '#D1FAE5',
      },
      {
        label: t('appointments.cancelled'),
        count: myAppointments.cancelled.length,
        color: '#DC2626',
        bg: '#FEE2E2',
      },
    ],
    [myAppointments, t]
  );

  const communicationStats = useMemo(() => {
    const allApts = [
      ...myAppointments.upcoming,
      ...myAppointments.completed,
      ...myAppointments.cancelled,
    ];
    let messaging = 0;
    let voice = 0;
    let video = 0;
    allApts.forEach((a) => {
      if (a.way_of_communication === 'Voice Call') voice++;
      else if (a.way_of_communication === 'Video Call') video++;
      else messaging++;
    });
    const total = allApts.length || 1;
    return [
      {
        label: 'Messaging',
        count: messaging,
        ratio: messaging / total,
        icon: 'message-circle' as const,
      },
      { label: 'Voice Call', count: voice, ratio: voice / total, icon: 'phone' as const },
      { label: 'Video Call', count: video, ratio: video / total, icon: 'video' as const },
    ];
  }, [myAppointments]);

  const maxBreakdownCount = Math.max(...statusBreakdown.map((s) => s.count), 1);

  const statsCards = [
    {
      icon: 'calendar' as const,
      value: totalAppointments,
      label: t('doctorFlow.totalAppointments'),
    },
    {
      icon: 'check-circle' as const,
      value: doctorStats.completedAppointments,
      label: t('appointments.completed'),
    },
    {
      icon: 'users' as const,
      value: doctorStats.totalPatients,
      label: t('doctorFlow.totalPatients'),
    },
    {
      icon: 'star' as const,
      value: doctorStats.avgRating > 0 ? doctorStats.avgRating : 0,
      label: t('doctors.rating'),
    },
  ];

  const isLoading = isLoadingAppointments || isLoadingReviews;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('doctorFlow.statistics')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          {statsCards.map((stat) => (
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
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('doctorFlow.totalAppointments')}</Text>
          {statusBreakdown.map((item) => (
            <View key={item.label} style={styles.breakdownRow}>
              <View style={styles.breakdownLabelRow}>
                <View style={[styles.breakdownDot, { backgroundColor: item.color }]} />
                <Text style={styles.breakdownLabel}>{item.label}</Text>
                <Text style={styles.breakdownCount}>{item.count}</Text>
              </View>
              <View style={styles.barBackground}>
                <View
                  style={[
                    styles.barFill,
                    {
                      backgroundColor: item.color,
                      width: `${(item.count / maxBreakdownCount) * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('doctors.rating')}</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.ratingValue}>
              {doctorStats.avgRating > 0 ? doctorStats.avgRating.toFixed(1) : '0.0'}
            </Text>
            <View style={styles.starsContainer}>
              <View style={styles.starsRow}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Feather
                    key={i}
                    name="star"
                    size={20}
                    color={i < Math.round(doctorStats.avgRating) ? '#F59E0B' : colors.border}
                  />
                ))}
              </View>
              <Text style={styles.reviewCountText}>
                Based on {doctorStats.totalReviews} {t('common.reviews')}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{t('doctorFlow.statistics')}</Text>
          {communicationStats.map((item) => (
            <View key={item.label} style={styles.commRow}>
              <View style={styles.commLabelRow}>
                <View style={styles.commIconCircle}>
                  <Feather name={item.icon} size={16} color={colors.brand} />
                </View>
                <Text style={styles.commLabel}>{item.label}</Text>
                <Text style={styles.commCount}>{item.count}</Text>
              </View>
              <View style={styles.barBackground}>
                <LinearGradient
                  colors={[...colors.gradientBrand]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.barFillGradient, { width: `${Math.max(item.ratio * 100, 2)}%` }]}
                />
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
};

export default DoctorStatistics;
