import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { Appointment, AppointmentStatus } from '@/types/models';
import {
  formatDate,
  formatTime,
  getStatusColor,
  getCommunicationIcon,
  parsePatientName,
  getInitials,
} from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type TabKey = AppointmentStatus;

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    tabRow: {
      flexDirection: 'row',
      paddingHorizontal: spacing.screenPadding,
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    tab: {
      flex: 1,
      paddingVertical: spacing.md,
      borderRadius: spacing.buttonRadius,
      alignItems: 'center',
    },
    tabInactive: {
      flex: 1,
      paddingVertical: spacing.md,
      borderRadius: spacing.buttonRadius,
      alignItems: 'center',
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    tabTextActive: {
      ...typography.label,
      color: c.textOnBrand,
    },
    tabTextInactive: {
      ...typography.label,
      color: c.textPrimary,
    },
    countText: {
      ...typography.caption,
      color: c.textTertiary,
      paddingHorizontal: spacing.screenPadding,
      marginBottom: spacing.md,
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
    patientInfo: {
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
      fontSize: 16,
    },
    patientName: {
      ...typography.label,
      color: c.textPrimary,
      flex: 1,
    },
    statusBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: spacing.pillRadius,
    },
    statusText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
    },
    cardDetails: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.lg,
      marginBottom: spacing.md,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    detailText: {
      ...typography.bodySmall,
      color: c.textSecondary,
    },
    communicationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
      marginBottom: spacing.md,
    },
    communicationText: {
      ...typography.bodySmall,
      color: c.brand,
      fontFamily: fontFamily.medium,
    },
    actionRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    completeButtonWrapper: {
      flex: 1,
    },
    completeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: spacing.buttonRadius,
      gap: spacing.xs,
    },
    completeButtonText: {
      ...typography.buttonSmall,
      color: c.textOnBrand,
    },
    cancelButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: spacing.buttonRadius,
      borderWidth: 1.5,
      borderColor: c.error,
      gap: spacing.xs,
    },
    cancelButtonText: {
      ...typography.buttonSmall,
      color: c.error,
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

const AppointmentsDoctor = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<TabKey>('upcoming');
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const TABS: { key: TabKey; label: string }[] = [
    { key: 'upcoming', label: t('appointments.upcoming') },
    { key: 'completed', label: t('appointments.completed') },
    { key: 'cancelled', label: t('appointments.cancelled') },
  ];

  const {
    myAppointments,
    isLoadingAppointments,
    fetchAllDoctorAppointments,
    updateAppointmentStatus,
  } = useDoctorStore();

  useEffect(() => {
    fetchAllDoctorAppointments();
  }, []);

  const appointments = useMemo(() => myAppointments[activeTab], [myAppointments, activeTab]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchAllDoctorAppointments();
    setRefreshing(false);
  }, [fetchAllDoctorAppointments]);

  const handleComplete = useCallback(
    (id: number) => {
      Alert.alert(t('doctorFlow.complete'), 'Mark this appointment as completed?', [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('common.yes'),
          onPress: () => {
            updateAppointmentStatus(id, 'completed').catch(() => {});
          },
        },
      ]);
    },
    [updateAppointmentStatus, t]
  );

  const handleCancel = useCallback(
    (id: number) => {
      Alert.alert(t('appointments.cancelTitle'), t('appointments.cancelMessage'), [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('common.yes'),
          style: 'destructive',
          onPress: () => {
            updateAppointmentStatus(id, 'cancelled').catch(() => {});
          },
        },
      ]);
    },
    [updateAppointmentStatus, t]
  );

  const handleCardPress = useCallback(
    (appointment: Appointment) => {
      navigation.navigate('DoctorAppointmentDetails', { appointment });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: Appointment }) => {
      const patientName = parsePatientName(item);
      const initial = getInitials(patientName);
      const statusColor = getStatusColor(item.status);

      return (
        <Pressable style={styles.card} onPress={() => handleCardPress(item)}>
          <View style={styles.cardTopRow}>
            <View style={styles.patientInfo}>
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>{initial}</Text>
              </LinearGradient>
              <Text style={styles.patientName} numberOfLines={1}>
                {patientName}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
              <Text style={[styles.statusText, { color: statusColor.text }]}>{item.status}</Text>
            </View>
          </View>

          <View style={styles.cardDetails}>
            <View style={styles.detailRow}>
              <Feather name="calendar" size={14} color={colors.textTertiary} />
              <Text style={styles.detailText}>{formatDate(item.date)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Feather name="clock" size={14} color={colors.textTertiary} />
              <Text style={styles.detailText}>{formatTime(item.time)}</Text>
            </View>
            {item.duration ? (
              <View style={styles.detailRow}>
                <Feather name="activity" size={14} color={colors.textTertiary} />
                <Text style={styles.detailText}>{item.duration}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.communicationRow}>
            <Feather
              name={getCommunicationIcon(item.way_of_communication)}
              size={14}
              color={colors.brand}
            />
            <Text style={styles.communicationText}>{item.way_of_communication}</Text>
          </View>

          {item.status === 'upcoming' ? (
            <View style={styles.actionRow}>
              <Pressable
                onPress={() => handleComplete(item.id)}
                style={styles.completeButtonWrapper}
              >
                <LinearGradient
                  colors={[...colors.gradientBrand]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.completeButton}
                >
                  <Feather name="check" size={14} color={colors.white} />
                  <Text style={styles.completeButtonText}>{t('doctorFlow.complete')}</Text>
                </LinearGradient>
              </Pressable>
              <Pressable style={styles.cancelButton} onPress={() => handleCancel(item.id)}>
                <Feather name="x" size={14} color={colors.error} />
                <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
              </Pressable>
            </View>
          ) : null}
        </Pressable>
      );
    },
    [styles, colors, handleComplete, handleCancel, handleCardPress]
  );

  const keyExtractor = useCallback((item: Appointment) => String(item.id), []);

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
        <Feather name="calendar" size={64} color={colors.textTertiary} />
        <Text style={styles.emptyTitle}>{t('doctorFlow.noAppointments')}</Text>
        <Text style={styles.emptySubtitle}>
          {activeTab === 'upcoming'
            ? 'New appointments will appear here when patients book with you.'
            : activeTab === 'completed'
              ? 'Completed appointments will be listed here.'
              : 'Cancelled appointments will show up here.'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t('doctorFlow.appointments')} />

      <View style={styles.tabRow}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return isActive ? (
            <LinearGradient
              key={tab.key}
              colors={[...colors.gradientBrand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.tab}
            >
              <Pressable onPress={() => setActiveTab(tab.key)}>
                <Text style={styles.tabTextActive}>{tab.label}</Text>
              </Pressable>
            </LinearGradient>
          ) : (
            <Pressable
              key={tab.key}
              style={styles.tabInactive}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={styles.tabTextInactive}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.countText}>
        {appointments.length} appointment{appointments.length !== 1 ? 's' : ''}
      </Text>

      <FlatList
        data={appointments}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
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

export default AppointmentsDoctor;
