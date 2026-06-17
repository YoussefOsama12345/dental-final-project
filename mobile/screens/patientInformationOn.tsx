import Header from '@/components/Header';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { getCommunicationIcon } from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Alert,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const EARLY_JOIN_MS = 5 * 60 * 1000;
const DEFAULT_DURATION_MS = 30 * 60 * 1000;

const parseDurationMs = (duration: string | null): number => {
  if (!duration) return DEFAULT_DURATION_MS;
  const [h, m, s] = duration.split(':').map(Number);
  const ms = ((h || 0) * 3600 + (m || 0) * 60 + (s || 0)) * 1000;
  return ms > 0 ? ms : DEFAULT_DURATION_MS;
};

const getSessionWindow = (date: string, time: string, duration: string | null) => {
  const start = new Date(`${date}T${time}`);
  const end = new Date(start.getTime() + parseDurationMs(duration));
  return { start, end };
};

const PLACEHOLDER_IMG: ImageSourcePropType = require('../assets/images/girldoctor.png');

const fmtDate = (d: string) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;
};

const fmtDuration = (d: string | null): string => {
  if (!d) return '—';
  const [h, m] = d.split(':').map(Number);
  if (h > 0 && m > 0) return `${h}h ${m}min`;
  if (h > 0) return `${h} hour`;
  return `${m} minutes`;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.backgroundSecondary },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { ...typography.bodyLarge, color: c.textTertiary },
    content: { padding: spacing.xl, paddingBottom: spacing.bottomBarHeight },
    doctorCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
      marginBottom: spacing.lg,
      alignItems: 'center',
    },
    doctorImage: {
      width: 80,
      height: 80,
      borderRadius: spacing.inputRadius,
      marginRight: spacing.lg,
      backgroundColor: c.border,
    },
    doctorInfo: { flex: 1 },
    doctorName: { ...typography.h4, color: c.textPrimary, marginBottom: spacing.sm },
    separator: { height: 1, backgroundColor: c.border, marginBottom: spacing.sm },
    doctorSpecialty: { ...typography.body, color: c.textSecondary },
    detailsCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
      marginBottom: spacing.xxl,
    },
    detailsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
    detailsRowWithBorder: { borderBottomWidth: 1, borderBottomColor: c.borderLight },
    detailLabel: { ...typography.body, color: c.textSecondary },
    detailValue: { ...typography.body, color: c.textPrimary, fontFamily: fontFamily.medium },
    sectionTitle: { ...typography.h4, color: c.textPrimary, marginBottom: spacing.md },
    patientCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
    },
    patientRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
    patientLabel: { ...typography.body, fontFamily: fontFamily.bold, color: c.textPrimary },
    patientValue: { ...typography.body, color: c.textPrimary, marginLeft: spacing.sm, flex: 1 },
    problemValueContainer: { flex: 1, alignItems: 'flex-start' },
    messageButton: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      left: '5%',
      right: '5%',
      width: '90%',
      borderRadius: 22,
      overflow: 'hidden',
    },
    messageGradient: {
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xxxl,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: spacing.buttonRadius,
    },
    messageText: { ...typography.button, color: c.textOnBrand, textAlign: 'center' },
    startRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  });

const PatientInformationOn = () => {
  const navigation = useNavigation<any>();
  const { selectedAppointment } = useAppointmentStore();
  const { user } = useAuthStore();
  const { doctors } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const doctor = selectedAppointment
    ? (doctors.find((d) => d.id === selectedAppointment.dentist_id) ?? null)
    : null;

  const doctorName = doctor
    ? `Dr. ${doctor.dentist_first_name} ${doctor.dentist_last_name}`
    : selectedAppointment
      ? `Doctor #${selectedAppointment.dentist_id}`
      : '—';

  const doctorImageSrc: ImageSourcePropType = doctor?.profile_image
    ? { uri: doctor.profile_image }
    : PLACEHOLDER_IMG;

  const patientName = user ? `${user.first_name} ${user.last_name}`.trim() || user.email : '—';

  if (!selectedAppointment) {
    return (
      <View style={styles.container}>
        <Header title={t('appointments.title')} />
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('appointments.noAppointments')}</Text>
        </View>
      </View>
    );
  }

  const handleStart = () => {
    const { start, end } = getSessionWindow(
      selectedAppointment.date,
      selectedAppointment.time,
      selectedAppointment.duration
    );
    const now = Date.now();

    if (now < start.getTime() - EARLY_JOIN_MS) {
      Alert.alert(
        t('appointments.viewDetails'),
        `${fmtDate(selectedAppointment.date)} ${fmtTime(selectedAppointment.time)}`
      );
      return;
    }

    if (now > end.getTime()) {
      Alert.alert(t('appointments.completed'), t('appointments.noAppointments'));
      return;
    }

    navigation.navigate('OnlineReservation', {
      counterpartName: doctorName,
      counterpartRole: doctor?.specialty || t('common.dentalSpecialist'),
      counterpartImage: doctorImageSrc,
      method: selectedAppointment.way_of_communication ?? 'Messaging',
      endAtMs: end.getTime(),
      notes: selectedAppointment.notes,
    });
  };

  return (
    <View style={styles.container}>
      <Header title={t('appointments.title')} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.doctorCard}>
          <Image source={doctorImageSrc} style={styles.doctorImage} resizeMode="cover" />
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>{doctorName}</Text>
            <View style={styles.separator} />
            <Text style={styles.doctorSpecialty}>
              {doctor?.specialty || t('common.dentalSpecialist')}
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
            <Text style={styles.detailLabel}>{t('appointments.date')}</Text>
            <Text style={styles.detailValue}>{fmtDate(selectedAppointment.date)}</Text>
          </View>
          <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
            <Text style={styles.detailLabel}>{t('appointments.time')}</Text>
            <Text style={styles.detailValue}>{fmtTime(selectedAppointment.time)}</Text>
          </View>
          <View style={[styles.detailsRow, styles.detailsRowWithBorder]}>
            <Text style={styles.detailLabel}>{t('booking.wayOfCommunication')}</Text>
            <Text style={styles.detailValue}>{selectedAppointment.way_of_communication}</Text>
          </View>
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Duration</Text>
            <Text style={styles.detailValue}>{fmtDuration(selectedAppointment.duration)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>{t('booking.patientDetails')}</Text>
        <View style={styles.patientCard}>
          <View style={styles.patientRow}>
            <Text style={styles.patientLabel}>{t('patientInfo.name')}:</Text>
            <Text style={styles.patientValue}>{patientName}</Text>
          </View>
          <View style={styles.patientRow}>
            <Text style={styles.patientLabel}>{t('appointments.status')}:</Text>
            <Text style={styles.patientValue}>{selectedAppointment.status}</Text>
          </View>
          {selectedAppointment.notes ? (
            <View style={styles.patientRow}>
              <Text style={styles.patientLabel}>{t('appointments.notes')}:</Text>
              <View style={styles.problemValueContainer}>
                <Text style={styles.patientValue}>{selectedAppointment.notes}</Text>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {selectedAppointment.status === 'upcoming' && (
        <TouchableOpacity activeOpacity={0.8} style={styles.messageButton} onPress={handleStart}>
          <LinearGradient
            colors={['#0EA5E9', '#10B981']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.messageGradient}
          >
            <View style={styles.startRow}>
              <Feather
                name={getCommunicationIcon(selectedAppointment.way_of_communication) as any}
                size={20}
                color={colors.white}
              />
              <Text style={styles.messageText}>{t('appointments.confirmBooking')}</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default PatientInformationOn;
