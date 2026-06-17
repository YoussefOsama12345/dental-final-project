import Header from '@/components/Header';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const formatDate = (d: string | null): string => {
  if (!d) return '—';
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatTime = (t: string | null): string => {
  if (!t) return '—';
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const display = h % 12 || 12;
  return `${display}:${String(m).padStart(2, '0')} ${period}`;
};

const formatDuration = (d: string | null): string => {
  if (!d) return '—';
  const [h, m] = d.split(':').map(Number);
  if (h > 0 && m > 0) return `${h}h ${m}min`;
  if (h > 0) return `${h} hour`;
  return `${m} minutes`;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.backgroundSecondary },
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.bottomBarHeight },
    doctorCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
      marginTop: spacing.xxl,
    },
    doctorImage: {
      width: 100,
      height: 100,
      borderRadius: spacing.inputRadius,
      marginRight: spacing.lg,
      backgroundColor: '#374151',
    },
    doctorInfo: { flex: 1, justifyContent: 'center' },
    doctorName: { ...typography.h4, color: c.textPrimary, marginBottom: spacing.sm },
    separator: { height: 1, backgroundColor: c.border, marginBottom: spacing.sm },
    doctorSpecialty: { ...typography.body, color: c.textSecondary },
    detailsCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.md,
      marginTop: spacing.lg,
    },
    patientSectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.md,
      marginLeft: 4,
    },
    detailsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingVertical: spacing.sm,
      paddingHorizontal: 4,
    },
    detailsRowWithBorder: { borderBottomWidth: 1, borderBottomColor: c.borderLight },
    detailLabel: {
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
      flex: 1,
    },
    detailValue: {
      ...typography.body,
      fontFamily: fontFamily.semiBold,
      color: c.textPrimary,
      flex: 1,
      textAlign: 'right',
    },
    notesValue: { textAlign: 'left', flex: 2 },
    confirmButton: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      left: '5%',
      right: '5%',
      width: '90%',
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    confirmGradient: {
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xxxl,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: spacing.buttonRadius,
      minHeight: 52,
    },
    confirmText: { ...typography.button, color: c.textOnBrand },
  });

const ReviewSummary = () => {
  const navigation = useNavigation<any>();
  const { bookingDraft, createAppointment, clearBookingDraft } = useAppointmentStore();
  const { selectedDoctor } = useDoctorStore();
  const [isLoading, setIsLoading] = useState(false);
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const doctorName =
    bookingDraft.doctorName || selectedDoctor
      ? (bookingDraft.doctorName ??
        `Dr. ${selectedDoctor?.dentist_first_name} ${selectedDoctor?.dentist_last_name}`)
      : '—';

  const doctorSpecialty = selectedDoctor?.specialty || t('common.dentalSpecialist');
  const doctorImageSrc: ImageSourcePropType =
    selectedDoctor?.profile_image_url || selectedDoctor?.profile_image
      ? { uri: (selectedDoctor.profile_image_url ?? selectedDoctor.profile_image) as string }
      : require('../assets/images/girldoctor.png');

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await createAppointment();
      clearBookingDraft();
      Alert.alert(t('booking.bookingSuccess'), t('appointments.bookingConfirmed'), [
        { text: t('common.ok'), onPress: () => navigation.navigate('MyAppointments') },
      ]);
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message || t('appointments.bookingFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title={t('booking.summary')} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.doctorCard}>
          <Image source={doctorImageSrc} style={styles.doctorImage} resizeMode="cover" />
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>{doctorName}</Text>
            <View style={styles.separator} />
            <Text style={styles.doctorSpecialty}>{doctorSpecialty}</Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
            <Text style={styles.detailLabel}>{t('appointments.date')}</Text>
            <Text style={styles.detailValue}>{formatDate(bookingDraft.date)}</Text>
          </View>
          <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
            <Text style={styles.detailLabel}>{t('appointments.time')}</Text>
            <Text style={styles.detailValue}>{formatTime(bookingDraft.time)}</Text>
          </View>
          <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
            <Text style={styles.detailLabel}>{t('booking.wayOfCommunication')}</Text>
            <Text style={styles.detailValue}>{bookingDraft.wayOfCommunication || '—'}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{formatDuration(bookingDraft.duration)}</Text>
          </View>
        </View>

        {bookingDraft.patientName && (
          <View style={styles.detailsCard}>
            <Text style={styles.patientSectionTitle}>{t('booking.patientDetails')}</Text>
            <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
              <Text style={styles.detailLabel}>Name</Text>
              <Text style={styles.detailValue}>{bookingDraft.patientName}</Text>
            </View>
            {bookingDraft.patientGender && (
              <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
                <Text style={styles.detailLabel}>Gender</Text>
                <Text style={styles.detailValue}>{bookingDraft.patientGender}</Text>
              </View>
            )}
            {bookingDraft.patientAge && (
              <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
                <Text style={styles.detailLabel}>Age</Text>
                <Text style={styles.detailValue}>{bookingDraft.patientAge}</Text>
              </View>
            )}
            {bookingDraft.notes && (
              <View style={styles.detailsRow}>
                <Text style={styles.detailLabel}>Notes</Text>
                <Text style={[styles.detailValue, styles.notesValue]}>{bookingDraft.notes}</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.confirmButton, isLoading && { opacity: 0.7 }]}
        onPress={handleConfirm}
        disabled={isLoading}
      >
        <LinearGradient
          colors={['#0EA5E9', '#10B981']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.confirmGradient}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.confirmText}>{t('booking.confirm')}</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

export default ReviewSummary;
