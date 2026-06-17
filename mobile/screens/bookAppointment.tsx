import Header from '@/components/Header';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const pad = (n: number) => String(n).padStart(2, '0');

const formatDisplayDate = (d: Date): string =>
  d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const formatDisplayTime = (d: Date): string =>
  d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    menuButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    icon: { width: 24, height: 24 },
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl + 60 },
    section: { marginTop: spacing.xxl },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.md,
    },
    pickerTrigger: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.cardRadius,
      borderWidth: 1.5,
      borderColor: c.border,
      padding: spacing.md,
      gap: spacing.md,
    },
    pickerTriggerActive: {
      borderColor: c.brand,
      borderWidth: 1.5,
    },
    pickerIconBox: {
      width: 44,
      height: 44,
      borderRadius: spacing.inputRadius,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pickerTextBox: {
      flex: 1,
      gap: 2,
    },
    pickerTriggerLabel: {
      ...typography.caption,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
    },
    pickerTriggerValue: {
      ...typography.bodyLarge,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
    },
    iosPickerCard: {
      marginTop: spacing.md,
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.border,
      overflow: 'hidden',
    },
    iosPicker: {
      width: '100%',
    },
    nextButton: {
      marginTop: 40,
      width: '90%',
      alignSelf: 'center',
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    nextGradient: {
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xxxl,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: spacing.buttonRadius,
    },
    nextText: { ...typography.button, color: c.textOnBrand },
  });

const BookAppointment = () => {
  const navigation = useNavigation();
  const { selectedDoctor } = useDoctorStore();
  const { updateBookingDraft } = useAppointmentStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const defaultTime = new Date();
  defaultTime.setHours(10, 0, 0, 0);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState(defaultTime);
  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === 'ios');
  const [showTimePicker, setShowTimePicker] = useState(Platform.OS === 'ios');

  useEffect(() => {
    if (selectedDoctor) {
      updateBookingDraft({
        doctorId: selectedDoctor.id,
        doctorName: `Dr. ${selectedDoctor.dentist_first_name} ${selectedDoctor.dentist_last_name}`,
      });
    }
  }, [selectedDoctor, updateBookingDraft]);

  const onDateChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) setSelectedDate(date);
  };

  const onTimeChange = (_event: DateTimePickerEvent, time?: Date) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (time) setSelectedTime(time);
  };

  const handleNext = () => {
    const dateStr = `${selectedDate.getFullYear()}-${pad(selectedDate.getMonth() + 1)}-${pad(selectedDate.getDate())}`;
    const timeStr = `${pad(selectedTime.getHours())}:${pad(selectedTime.getMinutes())}:00`;
    updateBookingDraft({ date: dateStr, time: timeStr });
    (navigation as any).navigate('WayCommunication');
  };

  return (
    <View style={styles.container}>
      <Header
        title={t('booking.title')}
        rightComponent={
          <TouchableOpacity activeOpacity={0.7} style={styles.menuButton}>
            <Image
              source={require('../assets/images/3dots.png')}
              style={styles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('booking.selectDate')}</Text>

          <TouchableOpacity
            activeOpacity={Platform.OS === 'ios' ? 1 : 0.7}
            style={[styles.pickerTrigger, showDatePicker && styles.pickerTriggerActive]}
            onPress={() => Platform.OS === 'android' && setShowDatePicker(true)}
          >
            <LinearGradient
              colors={['#EFF6FF', '#ECFDF5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.pickerIconBox}
            >
              <Ionicons name="calendar-outline" size={22} color={colors.brand} />
            </LinearGradient>
            <View style={styles.pickerTextBox}>
              <Text style={styles.pickerTriggerLabel}>{t('appointments.date')}</Text>
              <Text style={styles.pickerTriggerValue}>{formatDisplayDate(selectedDate)}</Text>
            </View>
            {Platform.OS === 'android' && (
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            )}
          </TouchableOpacity>

          {showDatePicker && (
            <View style={Platform.OS === 'ios' ? styles.iosPickerCard : undefined}>
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                minimumDate={today}
                onChange={onDateChange}
                accentColor={colors.brand}
                themeVariant="light"
                style={Platform.OS === 'ios' ? styles.iosPicker : undefined}
              />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('booking.selectTime')}</Text>

          <TouchableOpacity
            activeOpacity={Platform.OS === 'ios' ? 1 : 0.7}
            style={[styles.pickerTrigger, showTimePicker && styles.pickerTriggerActive]}
            onPress={() => Platform.OS === 'android' && setShowTimePicker(true)}
          >
            <LinearGradient
              colors={['#EFF6FF', '#ECFDF5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.pickerIconBox}
            >
              <Ionicons name="time-outline" size={22} color={colors.brand} />
            </LinearGradient>
            <View style={styles.pickerTextBox}>
              <Text style={styles.pickerTriggerLabel}>{t('appointments.time')}</Text>
              <Text style={styles.pickerTriggerValue}>{formatDisplayTime(selectedTime)}</Text>
            </View>
            {Platform.OS === 'android' && (
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            )}
          </TouchableOpacity>

          {showTimePicker && (
            <View style={Platform.OS === 'ios' ? styles.iosPickerCard : undefined}>
              <DateTimePicker
                value={selectedTime}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minuteInterval={15}
                onChange={onTimeChange}
                accentColor={colors.brand}
                themeVariant="light"
                style={Platform.OS === 'ios' ? styles.iosPicker : undefined}
              />
            </View>
          )}
        </View>

        <TouchableOpacity activeOpacity={0.8} style={styles.nextButton} onPress={handleNext}>
          <LinearGradient
            colors={['#0EA5E9', '#10B981']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.nextGradient}
          >
            <Text style={styles.nextText}>{t('booking.next')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default BookAppointment;
