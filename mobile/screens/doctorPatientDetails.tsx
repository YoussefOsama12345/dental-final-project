import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { Appointment } from '@/types/models';
import { formatDate, formatTime, getStatusColor, getCommunicationIcon } from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      marginHorizontal: spacing.screenPadding,
      marginTop: spacing.lg,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
    },
    avatarCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      ...typography.h3,
      color: c.textOnBrand,
      fontFamily: fontFamily.bold,
    },
    profileInfo: {
      flex: 1,
      marginLeft: spacing.md,
    },
    profileName: {
      ...typography.h4,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    profileId: {
      ...typography.bodySmall,
      color: c.textTertiary,
      marginTop: 2,
    },
    countBadge: {
      alignItems: 'center',
      backgroundColor: '#EBF5FF',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: spacing.cardRadius,
    },
    countValue: {
      ...typography.h3,
      color: c.brand,
      fontFamily: fontFamily.bold,
    },
    countLabel: {
      ...typography.caption,
      color: c.brand,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.screenPadding,
      marginTop: spacing.sectionGap,
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    sectionCount: {
      ...typography.caption,
      color: c.textTertiary,
    },
    listContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: 120,
    },
    appointmentCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.md,
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    cardDateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    cardDateText: {
      ...typography.label,
      color: c.textPrimary,
    },
    statusBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: spacing.pillRadius,
    },
    statusText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      textTransform: 'capitalize',
    },
    cardDetailsRow: {
      flexDirection: 'row',
      gap: spacing.xl,
      marginBottom: spacing.sm,
    },
    detailItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    detailText: {
      ...typography.bodySmall,
      color: c.textSecondary,
    },
    communicationText: {
      ...typography.bodySmall,
      color: c.brand,
      fontFamily: fontFamily.medium,
    },
    notesPreview: {
      ...typography.bodySmall,
      color: c.textTertiary,
      marginTop: spacing.sm,
      paddingTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
      lineHeight: 18,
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
    goBackButton: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: spacing.buttonRadius,
      backgroundColor: c.brand,
    },
    goBackButtonText: {
      ...typography.button,
      color: c.textOnBrand,
    },
  });

const DoctorPatientDetails = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const patientId = route.params?.patientId;
  const patientName = route.params?.patientName;
  const { myAppointments, fetchAllDoctorAppointments } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    fetchAllDoctorAppointments();
  }, [fetchAllDoctorAppointments]);

  const patientAppointments = useMemo(() => {
    if (!patientId) return [];
    const all = [
      ...myAppointments.upcoming,
      ...myAppointments.completed,
      ...myAppointments.cancelled,
    ];
    return all
      .filter((a) => a.patient === patientId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [myAppointments, patientId]);

  const initials = useMemo(() => {
    const parts = (patientName || '').split(' ').filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (patientName || 'P').substring(0, 2).toUpperCase();
  }, [patientName]);

  if (!patientId) {
    return (
      <View style={styles.container}>
        <Header title={t('doctorFlow.patientDetails')} />
        <View style={styles.emptyContainer}>
          <Feather name="alert-circle" size={48} color={colors.textTertiary} />
          <Text style={styles.emptyTitle}>Patient data not available.</Text>
          <Pressable onPress={() => navigation.goBack()} style={styles.goBackButton}>
            <Text style={styles.goBackButtonText}>{t('common.back')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const renderAppointment = ({ item }: { item: Appointment }) => {
    const statusColor = getStatusColor(item.status);
    return (
      <Pressable
        style={styles.appointmentCard}
        onPress={() => navigation.navigate('DoctorAppointmentDetails', { appointment: item })}
      >
        <View style={styles.cardTopRow}>
          <View style={styles.cardDateRow}>
            <Feather name="calendar" size={14} color={colors.textTertiary} />
            <Text style={styles.cardDateText}>{formatDate(item.date)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.cardDetailsRow}>
          <View style={styles.detailItem}>
            <Feather name="clock" size={14} color={colors.textTertiary} />
            <Text style={styles.detailText}>{formatTime(item.time)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Feather
              name={getCommunicationIcon(item.way_of_communication)}
              size={14}
              color={colors.brand}
            />
            <Text style={styles.communicationText}>{item.way_of_communication}</Text>
          </View>
        </View>

        {item.notes ? (
          <Text style={styles.notesPreview} numberOfLines={2}>
            {item.notes}
          </Text>
        ) : null}
      </Pressable>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="calendar" size={56} color={colors.textTertiary} />
      <Text style={styles.emptyTitle}>{t('doctorFlow.noAppointments')}</Text>
      <Text style={styles.emptySubtitle}>
        There are no appointments recorded with this patient.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title={patientName || `Patient #${patientId}`} />

      <View style={styles.profileCard}>
        <LinearGradient
          colors={[...colors.gradientBrand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarCircle}
        >
          <Text style={styles.avatarText}>{initials}</Text>
        </LinearGradient>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{patientName || `Patient #${patientId}`}</Text>
          <Text style={styles.profileId}>
            {t('doctorFlow.patientDetails')} ID: #{patientId}
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countValue}>{patientAppointments.length}</Text>
          <Text style={styles.countLabel}>Visits</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t('doctorFlow.appointments')}</Text>
        <Text style={styles.sectionCount}>
          {patientAppointments.length} record{patientAppointments.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={patientAppointments}
        renderItem={renderAppointment}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
};

export default DoctorPatientDetails;
