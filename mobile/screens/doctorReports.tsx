import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { Appointment } from '@/types/models';
import { formatDate, getCommunicationIcon, getInitials, parsePatientName } from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type FilterKey = 'all' | 'pending' | 'reviewed';

interface ReportItem {
  id: number;
  appointment: Appointment;
  patientName: string;
  initials: string;
  date: string;
  reviewStatus: 'Reviewed' | 'Pending';
}

const deriveReports = (appointments: {
  upcoming: Appointment[];
  completed: Appointment[];
}): ReportItem[] => {
  const reviewed: ReportItem[] = appointments.completed.map((a) => {
    const name = parsePatientName(a);
    return {
      id: a.id,
      appointment: a,
      patientName: name,
      initials: getInitials(name),
      date: formatDate(a.date),
      reviewStatus: 'Reviewed',
    };
  });

  const pending: ReportItem[] = appointments.upcoming.map((a) => {
    const name = parsePatientName(a);
    return {
      id: a.id,
      appointment: a,
      patientName: name,
      initials: getInitials(name),
      date: formatDate(a.date),
      reviewStatus: 'Pending',
    };
  });

  return [...pending, ...reviewed];
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    filterRow: {
      paddingHorizontal: spacing.screenPadding,
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    filterChip: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm,
      borderRadius: spacing.pillRadius,
    },
    filterChipInactive: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm,
      borderRadius: spacing.pillRadius,
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    filterTextActive: {
      ...typography.label,
      color: c.textOnBrand,
    },
    filterTextInactive: {
      ...typography.label,
      color: c.textPrimary,
    },
    statsRow: {
      flexDirection: 'row',
      marginHorizontal: spacing.screenPadding,
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.sm,
      marginBottom: spacing.lg,
      alignItems: 'center',
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
      gap: 2,
    },
    statIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xs,
    },
    statNumber: {
      ...typography.h4,
      color: c.textPrimary,
    },
    statLabel: {
      ...typography.caption,
      color: c.textTertiary,
    },
    statDivider: {
      width: 1,
      height: 40,
      backgroundColor: c.borderLight,
    },
    listContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: 120,
      gap: spacing.md,
    },
    card: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    patientRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      marginRight: spacing.sm,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    avatarText: {
      ...typography.label,
      color: c.textOnBrand,
      fontSize: 14,
    },
    patientMeta: {
      flex: 1,
    },
    patientName: {
      ...typography.label,
      color: c.textPrimary,
      marginBottom: 2,
    },
    dateText: {
      ...typography.caption,
      color: c.textTertiary,
    },
    notesText: {
      ...typography.bodySmall,
      color: c.textSecondary,
      lineHeight: 20,
      marginBottom: spacing.md,
    },
    cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    commBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      backgroundColor: '#F0F9FF',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: spacing.pillRadius,
    },
    commText: {
      ...typography.caption,
      color: c.brand,
      fontFamily: fontFamily.medium,
    },
    reviewBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: spacing.pillRadius,
    },
    reviewDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    reviewText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 80,
      paddingHorizontal: spacing.xxxl,
    },
    emptyTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginTop: spacing.xl,
      marginBottom: spacing.sm,
    },
    emptySubtitle: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
      lineHeight: 22,
    },
  });

const DoctorReports = () => {
  const { t } = useTranslation();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const { myAppointments, isLoadingAppointments, fetchAllDoctorAppointments } = useDoctorStore();

  const FILTERS: { key: FilterKey; label: string }[] = [
    { key: 'all', label: t('common.seeAll') },
    { key: 'pending', label: t('appointments.pending') },
    { key: 'reviewed', label: t('appointments.completed') },
  ];

  useEffect(() => {
    fetchAllDoctorAppointments();
  }, []);

  const allReports = useMemo(
    () =>
      deriveReports({
        upcoming: myAppointments.upcoming,
        completed: myAppointments.completed,
      }),
    [myAppointments.upcoming, myAppointments.completed]
  );

  const filteredReports = useMemo(() => {
    if (activeFilter === 'pending') return allReports.filter((r) => r.reviewStatus === 'Pending');
    if (activeFilter === 'reviewed') return allReports.filter((r) => r.reviewStatus === 'Reviewed');
    return allReports;
  }, [allReports, activeFilter]);

  const stats = useMemo(() => {
    const total = allReports.length;
    const pending = allReports.filter((r) => r.reviewStatus === 'Pending').length;
    const reviewed = allReports.filter((r) => r.reviewStatus === 'Reviewed').length;
    return { total, pending, reviewed };
  }, [allReports]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAllDoctorAppointments();
    setRefreshing(false);
  }, [fetchAllDoctorAppointments]);

  const renderItem = useCallback(
    ({ item }: { item: ReportItem }) => {
      const isReviewed = item.reviewStatus === 'Reviewed';

      return (
        <Pressable style={styles.card}>
          <View style={styles.cardTopRow}>
            <View style={styles.patientRow}>
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>{item.initials}</Text>
              </LinearGradient>
              <View style={styles.patientMeta}>
                <Text style={styles.patientName} numberOfLines={1}>
                  {item.patientName}
                </Text>
                <Text style={styles.dateText}>{item.date}</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textTertiary} />
          </View>

          {item.appointment.notes ? (
            <Text style={styles.notesText} numberOfLines={2}>
              {item.appointment.notes}
            </Text>
          ) : null}

          <View style={styles.cardFooter}>
            <View style={styles.commBadge}>
              <Feather
                name={getCommunicationIcon(item.appointment.way_of_communication)}
                size={12}
                color={colors.brand}
              />
              <Text style={styles.commText}>{item.appointment.way_of_communication}</Text>
            </View>
            <View
              style={[styles.reviewBadge, { backgroundColor: isReviewed ? '#D1FAE5' : '#FEF3C7' }]}
            >
              <View
                style={[styles.reviewDot, { backgroundColor: isReviewed ? '#047857' : '#D97706' }]}
              />
              <Text style={[styles.reviewText, { color: isReviewed ? '#047857' : '#D97706' }]}>
                {item.reviewStatus}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [styles, colors]
  );

  const keyExtractor = useCallback((item: ReportItem) => String(item.id), []);

  const renderEmpty = () => {
    if (isLoadingAppointments && !refreshing) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      );
    }
    return (
      <View style={styles.emptyContainer}>
        <Feather name="clipboard" size={64} color={colors.textTertiary} />
        <Text style={styles.emptyTitle}>{t('doctorFlow.reports')}</Text>
        <Text style={styles.emptySubtitle}>
          Patient consultation reports will appear here as appointments are scheduled and completed.
        </Text>
      </View>
    );
  };

  const renderHeader = () => (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((filter) => {
          const isActive = activeFilter === filter.key;
          return isActive ? (
            <LinearGradient
              key={filter.key}
              colors={[...colors.gradientBrand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.filterChip}
            >
              <Pressable onPress={() => setActiveFilter(filter.key)}>
                <Text style={styles.filterTextActive}>{filter.label}</Text>
              </Pressable>
            </LinearGradient>
          ) : (
            <Pressable
              key={filter.key}
              style={styles.filterChipInactive}
              onPress={() => setActiveFilter(filter.key)}
            >
              <Text style={styles.filterTextInactive}>{filter.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: '#EFF6FF' }]}>
            <Feather name="clipboard" size={16} color={colors.brand} />
          </View>
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>{t('doctorFlow.totalAppointments')}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: '#FFFBEB' }]}>
            <Feather name="clock" size={16} color="#D97706" />
          </View>
          <Text style={styles.statNumber}>{stats.pending}</Text>
          <Text style={styles.statLabel}>{t('appointments.pending')}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <View style={[styles.statIconWrap, { backgroundColor: '#ECFDF5' }]}>
            <Feather name="check-circle" size={16} color="#047857" />
          </View>
          <Text style={styles.statNumber}>{stats.reviewed}</Text>
          <Text style={styles.statLabel}>{t('appointments.completed')}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title={t('doctorFlow.reports')} />

      <FlatList
        data={filteredReports}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
      />
    </View>
  );
};

export default DoctorReports;
