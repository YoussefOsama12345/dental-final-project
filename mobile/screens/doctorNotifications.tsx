import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { getRelativeTime } from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

interface NotificationItem {
  id: string;
  type: 'appointment' | 'review';
  title: string;
  description: string;
  timestamp: Date;
  isUnread: boolean;
}

const getGroupLabel = (date: Date, t: (key: string) => string): string => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today.getTime() - itemDate.getTime()) / 86400000);

  if (diffDays === 0) return t('common.today') || 'Today';
  if (diffDays <= 7) return 'This Week';
  return 'Earlier';
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    listContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: 120,
    },
    sectionHeader: {
      paddingTop: spacing.xl,
      paddingBottom: spacing.md,
    },
    sectionTitle: {
      ...typography.label,
      color: c.textSecondary,
      fontFamily: fontFamily.semiBold,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontSize: 12,
    },
    notificationCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.sm,
    },
    unreadDot: {
      position: 'absolute',
      top: spacing.cardPadding,
      left: spacing.sm,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: c.brand,
    },
    iconCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    notificationContent: {
      flex: 1,
      marginLeft: spacing.md,
    },
    notificationTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    notificationTitle: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    notificationTime: {
      ...typography.caption,
      color: c.textTertiary,
    },
    notificationDescription: {
      ...typography.bodySmall,
      color: c.textSecondary,
      lineHeight: 18,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 120,
      paddingHorizontal: spacing.xxxl,
    },
    emptyIconCircle: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: c.borderLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xl,
    },
    emptyTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.sm,
    },
    emptySubtitle: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
      lineHeight: 22,
    },
  });

const DoctorNotifications = () => {
  const { t } = useTranslation();
  const { myAppointments, myReviews, fetchAllDoctorAppointments, fetchMyReviews } =
    useDoctorStore();
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    fetchAllDoctorAppointments();
    fetchMyReviews();
  }, [fetchAllDoctorAppointments, fetchMyReviews]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchAllDoctorAppointments(), fetchMyReviews()]);
    setRefreshing(false);
  }, [fetchAllDoctorAppointments, fetchMyReviews]);

  const notifications = useMemo(() => {
    const items: NotificationItem[] = [];

    myAppointments.upcoming.forEach((apt) => {
      const date = new Date(apt.date + 'T' + (apt.time || '00:00:00'));
      items.push({
        id: `apt-${apt.id}`,
        type: 'appointment',
        title: t('doctorFlow.appointments'),
        description: `${apt.notes || `Patient #${apt.patient}`} - ${apt.way_of_communication}`,
        timestamp: date,
        isUnread: false,
      });
    });

    myReviews.forEach((review) => {
      const date = new Date(review.created_at);
      items.push({
        id: `rev-${review.id}`,
        type: 'review',
        title: t('doctorFlow.reviews'),
        description: `${review.patient_name} rated you ${review.rating}/5${review.feedback ? ` - "${review.feedback}"` : ''}`,
        timestamp: date,
        isUnread: false,
      });
    });

    items.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    items.forEach((item, index) => {
      if (index < 3) item.isUnread = true;
    });

    return items;
  }, [myAppointments, myReviews]);

  const groupedData = useMemo(() => {
    const groups: { label: string; data: NotificationItem[] }[] = [];
    const groupMap = new Map<string, NotificationItem[]>();

    notifications.forEach((item) => {
      const label = getGroupLabel(item.timestamp, t);
      if (!groupMap.has(label)) {
        groupMap.set(label, []);
      }
      groupMap.get(label)!.push(item);
    });

    const order = [t('common.today') || 'Today', 'This Week', 'Earlier'];
    order.forEach((label) => {
      const data = groupMap.get(label);
      if (data && data.length > 0) {
        groups.push({ label, data });
      }
    });

    return groups;
  }, [notifications]);

  const flatData = useMemo(() => {
    const result: (string | NotificationItem)[] = [];
    groupedData.forEach((group) => {
      result.push(group.label);
      result.push(...group.data);
    });
    return result;
  }, [groupedData]);

  const renderItem = ({ item }: { item: string | NotificationItem }) => {
    if (typeof item === 'string') {
      return (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{item}</Text>
        </View>
      );
    }

    const iconName = item.type === 'appointment' ? 'calendar' : 'star';
    const iconBg = item.type === 'appointment' ? '#EBF5FF' : '#FEF3C7';
    const iconColor = item.type === 'appointment' ? colors.brand : '#F59E0B';

    return (
      <View style={styles.notificationCard}>
        {item.isUnread ? <View style={styles.unreadDot} /> : null}
        <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
          <Feather name={iconName} size={20} color={iconColor} />
        </View>
        <View style={styles.notificationContent}>
          <View style={styles.notificationTop}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            <Text style={styles.notificationTime}>
              {getRelativeTime(item.timestamp.toISOString())}
            </Text>
          </View>
          <Text style={styles.notificationDescription} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Feather name="bell-off" size={48} color={colors.textTertiary} />
      </View>
      <Text style={styles.emptyTitle}>{t('doctorFlow.noNotifications')}</Text>
      <Text style={styles.emptySubtitle}>
        Notifications about new appointments and reviews will appear here.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title={t('doctorFlow.notifications')} />

      <FlatList
        data={flatData}
        renderItem={renderItem}
        keyExtractor={(item, index) => (typeof item === 'string' ? `header-${index}` : item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
      />
    </View>
  );
};

export default DoctorNotifications;
