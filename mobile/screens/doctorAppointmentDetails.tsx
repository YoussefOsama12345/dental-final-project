import Header from '@/components/Header';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { Appointment, AppointmentStatus } from '@/types/models';
import { formatDate, formatTime, getCommunicationIcon, parsePatientName } from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const getStatusConfig = (
  status: AppointmentStatus,
  t: (key: string) => string
): { bg: string; text: string; label: string } => {
  switch (status) {
    case 'upcoming':
      return { bg: '#E0F2FE', text: '#0284C7', label: t('appointments.upcoming') };
    case 'completed':
      return { bg: '#D1FAE5', text: '#047857', label: t('appointments.completed') };
    case 'cancelled':
      return { bg: '#FEE2E2', text: '#DC2626', label: t('appointments.cancelled') };
    default:
      return { bg: '#F3F4F6', text: '#6B7280', label: status };
  }
};

const EARLY_JOIN_MS = 5 * 60 * 1000;
const DEFAULT_DURATION_MS = 30 * 60 * 1000;

const parseDurationMs = (duration: string | null): number => {
  if (!duration) return DEFAULT_DURATION_MS;
  const [h, m, s] = duration.split(':').map(Number);
  const ms = ((h || 0) * 3600 + (m || 0) * 60 + (s || 0)) * 1000;
  return ms > 0 ? ms : DEFAULT_DURATION_MS;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.xxxl,
      gap: spacing.md,
    },
    errorText: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
    },
    errorButton: {
      marginTop: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: spacing.buttonRadius,
      backgroundColor: c.brand,
    },
    errorButtonText: {
      ...typography.button,
      color: c.textOnBrand,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.lg,
    },
    card: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.lg,
    },
    patientRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatar: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      ...typography.h3,
      color: c.textOnBrand,
      fontFamily: fontFamily.bold,
    },
    patientInfo: {
      flex: 1,
      marginLeft: spacing.md,
    },
    patientName: {
      ...typography.h4,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    patientId: {
      ...typography.bodySmall,
      color: c.textTertiary,
      marginTop: 2,
    },
    statusBadgeGradient: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: spacing.pillRadius,
    },
    statusTextWhite: {
      ...typography.caption,
      color: c.textOnBrand,
      fontFamily: fontFamily.semiBold,
    },
    statusBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: spacing.pillRadius,
    },
    statusText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
    },
    sectionLabel: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
      marginBottom: spacing.lg,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    iconCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: '#EBF5FF',
      alignItems: 'center',
      justifyContent: 'center',
    },
    infoContent: {
      marginLeft: spacing.md,
      flex: 1,
    },
    infoTitle: {
      ...typography.caption,
      color: c.textTertiary,
    },
    infoValue: {
      ...typography.bodyLarge,
      color: c.textPrimary,
      fontFamily: fontFamily.medium,
      marginTop: 2,
    },
    notesText: {
      ...typography.body,
      color: c.textSecondary,
      lineHeight: 22,
    },
    actionContainer: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: spacing.xxxl,
      paddingTop: spacing.lg,
      gap: spacing.md,
      backgroundColor: c.surface,
      borderTopWidth: 1,
      borderTopColor: c.borderCard,
    },
    actionRow: {
      flexDirection: 'row',
      gap: spacing.md,
    },
    sessionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingVertical: 13,
      borderRadius: spacing.buttonRadius,
      borderWidth: 1.5,
      borderColor: c.brand,
      backgroundColor: '#F0F9FF',
    },
    sessionButtonText: {
      ...typography.button,
      color: c.brand,
    },
    completeWrapper: {
      flex: 2,
    },
    completeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: spacing.buttonRadius,
      gap: spacing.sm,
    },
    completeButtonText: {
      ...typography.button,
      color: c.textOnBrand,
    },
    cancelButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: spacing.buttonRadius,
      borderWidth: 1.5,
      borderColor: c.error,
      gap: spacing.sm,
    },
    cancelButtonText: {
      ...typography.button,
      color: c.error,
    },
  });

const DoctorAppointmentDetails = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const appointment: Appointment | undefined = route.params?.appointment;
  const { updateAppointmentStatus } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const [completingLoading, setCompletingLoading] = useState(false);
  const [cancellingLoading, setCancellingLoading] = useState(false);

  const handleComplete = useCallback(() => {
    if (!appointment) return;
    Alert.alert(
      t('doctorFlow.complete'),
      'Are you sure you want to mark this appointment as completed?',
      [
        { text: t('common.no'), style: 'cancel' },
        {
          text: t('common.yes'),
          onPress: async () => {
            setCompletingLoading(true);
            try {
              await updateAppointmentStatus(appointment.id, 'completed');
              navigation.goBack();
            } catch {
              Alert.alert(t('common.error'), 'Failed to update appointment status.');
            } finally {
              setCompletingLoading(false);
            }
          },
        },
      ]
    );
  }, [appointment, updateAppointmentStatus, navigation, t]);

  const handleCancel = useCallback(() => {
    if (!appointment) return;
    Alert.alert(t('appointments.cancelTitle'), t('appointments.cancelMessage'), [
      { text: t('common.no'), style: 'cancel' },
      {
        text: t('common.yes'),
        style: 'destructive',
        onPress: async () => {
          setCancellingLoading(true);
          try {
            await updateAppointmentStatus(appointment.id, 'cancelled');
            navigation.goBack();
          } catch {
            Alert.alert(t('common.error'), 'Failed to cancel appointment.');
          } finally {
            setCancellingLoading(false);
          }
        },
      },
    ]);
  }, [appointment, updateAppointmentStatus, navigation, t]);

  const handleStartSession = useCallback(() => {
    if (!appointment) return;
    const start = new Date(`${appointment.date}T${appointment.time}`);
    const end = new Date(start.getTime() + parseDurationMs(appointment.duration));
    const now = Date.now();

    if (now < start.getTime() - EARLY_JOIN_MS) {
      Alert.alert(
        'Reservation Not Started Yet',
        `This session starts on ${formatDate(appointment.date)} at ${formatTime(
          appointment.time
        )}. You can join up to 5 minutes early.`
      );
      return;
    }

    if (now > end.getTime()) {
      Alert.alert(
        'Session Time Passed',
        'The scheduled window for this reservation has ended. You can mark it as completed.'
      );
      return;
    }

    navigation.navigate('OnlineReservation', {
      counterpartName: parsePatientName(appointment),
      counterpartRole: 'Patient',
      method: appointment.way_of_communication ?? 'Messaging',
      endAtMs: end.getTime(),
      notes: appointment.notes,
    });
  }, [appointment, navigation]);

  if (!appointment) {
    return (
      <View style={styles.container}>
        <Header title={t('doctorFlow.appointmentDetails')} />
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={48} color={colors.textTertiary} />
          <Text style={styles.errorText}>Appointment data not available.</Text>
          <Pressable onPress={() => navigation.goBack()} style={styles.errorButton}>
            <Text style={styles.errorButtonText}>{t('common.back')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const patientName = parsePatientName(appointment);
  const statusConfig = getStatusConfig(appointment.status, t);
  const initial = patientName
    .replace(/^Patient\s*#?\s*/, '')
    .charAt(0)
    .toUpperCase();

  return (
    <View style={styles.container}>
      <Header title={t('doctorFlow.appointmentDetails')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.patientRow}>
            <LinearGradient
              colors={[...colors.gradientBrand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{initial}</Text>
            </LinearGradient>
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>{patientName}</Text>
              <Text style={styles.patientId}>ID: #{appointment.patient}</Text>
            </View>
            {appointment.status === 'upcoming' ? (
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.statusBadgeGradient}
              >
                <Text style={styles.statusTextWhite}>{statusConfig.label}</Text>
              </LinearGradient>
            ) : (
              <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                <Text style={[styles.statusText, { color: statusConfig.text }]}>
                  {statusConfig.label}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>
            {t('appointments.date')} & {t('appointments.time')}
          </Text>
          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Feather name="calendar" size={18} color={colors.brand} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>{t('appointments.date')}</Text>
              <Text style={styles.infoValue}>{formatDate(appointment.date)}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Feather name="clock" size={18} color={colors.brand} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>{t('appointments.time')}</Text>
              <Text style={styles.infoValue}>{formatTime(appointment.time)}</Text>
            </View>
          </View>
          {appointment.duration ? (
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}>
                <Feather name="activity" size={18} color={colors.brand} />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Duration</Text>
                <Text style={styles.infoValue}>{appointment.duration}</Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Communication</Text>
          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <Feather
                name={getCommunicationIcon(appointment.way_of_communication)}
                size={18}
                color={colors.brand}
              />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Method</Text>
              <Text style={styles.infoValue}>{appointment.way_of_communication}</Text>
            </View>
          </View>
        </View>

        {appointment.notes ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>{t('appointments.notes')}</Text>
            <Text style={styles.notesText}>{appointment.notes}</Text>
          </View>
        ) : null}

        <View style={{ height: 120 }} />
      </ScrollView>

      {appointment.status === 'upcoming' ? (
        <View style={styles.actionContainer}>
          <Pressable
            style={styles.sessionButton}
            onPress={handleStartSession}
            disabled={completingLoading || cancellingLoading}
          >
            <Feather
              name={getCommunicationIcon(appointment.way_of_communication)}
              size={18}
              color={colors.brand}
            />
            <Text style={styles.sessionButtonText}>Start Session</Text>
          </Pressable>
          <View style={styles.actionRow}>
            <Pressable
              style={styles.completeWrapper}
              onPress={handleComplete}
              disabled={completingLoading || cancellingLoading}
            >
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.completeButton,
                  (completingLoading || cancellingLoading) && { opacity: 0.6 },
                ]}
              >
                {completingLoading ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <>
                    <Feather name="check-circle" size={18} color={colors.white} />
                    <Text style={styles.completeButtonText}>{t('doctorFlow.complete')}</Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
            <Pressable
              style={[
                styles.cancelButton,
                (completingLoading || cancellingLoading) && { opacity: 0.6 },
              ]}
              onPress={handleCancel}
              disabled={completingLoading || cancellingLoading}
            >
              {cancellingLoading ? (
                <ActivityIndicator size="small" color={colors.error} />
              ) : (
                <>
                  <Feather name="x-circle" size={18} color={colors.error} />
                  <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
                </>
              )}
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
};

export default DoctorAppointmentDetails;
