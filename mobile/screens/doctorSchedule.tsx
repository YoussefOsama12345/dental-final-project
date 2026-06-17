import Header from '@/components/Header';
import { STORAGE_KEYS } from '@/constants/api';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

interface DaySchedule {
  enabled: boolean;
  start: string;
  end: string;
}

type WeekSchedule = Record<string, DaySchedule>;

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const HOURS = [
  '06:00',
  '07:00',
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
];

const DEFAULT_SCHEDULE: WeekSchedule = {
  Sunday: { enabled: true, start: '09:00', end: '17:00' },
  Monday: { enabled: true, start: '09:00', end: '17:00' },
  Tuesday: { enabled: true, start: '09:00', end: '17:00' },
  Wednesday: { enabled: true, start: '09:00', end: '17:00' },
  Thursday: { enabled: true, start: '09:00', end: '17:00' },
  Friday: { enabled: false, start: '09:00', end: '17:00' },
  Saturday: { enabled: false, start: '09:00', end: '17:00' },
};

const formatTimeDisplay = (time: string): string => {
  const parts = time.split(':');
  if (parts.length < 2) return time;
  let hours = parseInt(parts[0], 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${parts[1]} ${ampm}`;
};

const cycleTime = (current: string, direction: 'next' | 'prev'): string => {
  const idx = HOURS.indexOf(current);
  if (idx === -1) return current;
  if (direction === 'next') {
    return HOURS[(idx + 1) % HOURS.length];
  }
  return HOURS[(idx - 1 + HOURS.length) % HOURS.length];
};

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
    description: {
      ...typography.body,
      color: c.textSecondary,
      lineHeight: 22,
      marginBottom: spacing.sectionGap,
    },
    dayCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.md,
    },
    dayCardDisabled: {
      backgroundColor: c.backgroundSecondary,
    },
    dayHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    dayNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dayName: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },
    dayNameDisabled: {
      color: c.textTertiary,
    },
    activeBadge: {
      backgroundColor: '#D1FAE5',
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: spacing.pillRadius,
    },
    activeBadgeText: {
      ...typography.caption,
      color: '#047857',
      fontFamily: fontFamily.medium,
      fontSize: 10,
    },
    offBadge: {
      backgroundColor: c.borderLight,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: spacing.pillRadius,
    },
    offBadgeText: {
      ...typography.caption,
      color: c.textTertiary,
      fontFamily: fontFamily.medium,
      fontSize: 10,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.md,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    timeBlock: {
      flex: 1,
    },
    timeLabel: {
      ...typography.caption,
      color: c.textTertiary,
      marginBottom: spacing.xs,
    },
    timeButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.inputRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
      gap: spacing.sm,
    },
    timeValue: {
      ...typography.body,
      color: c.textPrimary,
      fontFamily: fontFamily.medium,
      flex: 1,
    },
    timeSeparator: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.lg,
    },
    saveWrapper: {
      marginTop: spacing.sectionGap,
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    saveButton: {
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: spacing.buttonRadius,
    },
    saveButtonText: {
      ...typography.button,
      color: c.textOnBrand,
    },
  });

const DoctorSchedule = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const [schedule, setSchedule] = useState<WeekSchedule>(DEFAULT_SCHEDULE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    const loadSchedule = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEYS.DOCTOR_SCHEDULE);
        if (stored) {
          setSchedule(JSON.parse(stored));
        }
      } catch {}
      setIsLoading(false);
    };
    loadSchedule();
  }, []);

  const toggleDay = useCallback((day: string) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));
  }, []);

  const cycleStartTime = useCallback((day: string) => {
    setSchedule((prev) => {
      const newStart = cycleTime(prev[day].start, 'next');
      const newStartIdx = HOURS.indexOf(newStart);
      const endIdx = HOURS.indexOf(prev[day].end);
      if (newStartIdx >= endIdx) {
        const bumpedEndIdx = Math.min(newStartIdx + 1, HOURS.length - 1);
        return {
          ...prev,
          [day]: { ...prev[day], start: newStart, end: HOURS[bumpedEndIdx] },
        };
      }
      return {
        ...prev,
        [day]: { ...prev[day], start: newStart },
      };
    });
  }, []);

  const cycleEndTime = useCallback((day: string) => {
    setSchedule((prev) => {
      const newEnd = cycleTime(prev[day].end, 'next');
      const startIdx = HOURS.indexOf(prev[day].start);
      const newEndIdx = HOURS.indexOf(newEnd);
      if (newEndIdx <= startIdx) {
        return prev;
      }
      return {
        ...prev,
        [day]: { ...prev[day], end: newEnd },
      };
    });
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DOCTOR_SCHEDULE, JSON.stringify(schedule));
      Alert.alert(t('common.success'), 'Schedule saved successfully.', [
        { text: t('common.ok'), onPress: () => navigation.goBack() },
      ]);
    } catch {
      Alert.alert(t('common.error'), 'Failed to save schedule.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('doctorFlow.schedule')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.description}>
          Set your working hours for each day. Patients will see these when booking appointments.
        </Text>

        {DAYS.map((day) => {
          const daySchedule = schedule[day];
          return (
            <View
              key={day}
              style={[styles.dayCard, !daySchedule.enabled && styles.dayCardDisabled]}
            >
              <View style={styles.dayHeader}>
                <View style={styles.dayNameRow}>
                  <Text style={[styles.dayName, !daySchedule.enabled && styles.dayNameDisabled]}>
                    {day}
                  </Text>
                  {daySchedule.enabled ? (
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeBadgeText}>{t('appointments.confirmed')}</Text>
                    </View>
                  ) : (
                    <View style={styles.offBadge}>
                      <Text style={styles.offBadgeText}>{t('appointments.cancelled')}</Text>
                    </View>
                  )}
                </View>
                <Switch
                  value={daySchedule.enabled}
                  onValueChange={() => toggleDay(day)}
                  trackColor={{ false: colors.borderCard, true: colors.brandAccent }}
                  thumbColor={colors.white}
                />
              </View>

              {daySchedule.enabled ? (
                <View style={styles.timeRow}>
                  <View style={styles.timeBlock}>
                    <Text style={styles.timeLabel}>{t('doctorFlow.morning')}</Text>
                    <Pressable style={styles.timeButton} onPress={() => cycleStartTime(day)}>
                      <Feather name="clock" size={14} color={colors.brand} />
                      <Text style={styles.timeValue}>{formatTimeDisplay(daySchedule.start)}</Text>
                      <Feather name="chevron-right" size={14} color={colors.textTertiary} />
                    </Pressable>
                  </View>
                  <View style={styles.timeSeparator}>
                    <Feather name="arrow-right" size={16} color={colors.textTertiary} />
                  </View>
                  <View style={styles.timeBlock}>
                    <Text style={styles.timeLabel}>{t('doctorFlow.evening')}</Text>
                    <Pressable style={styles.timeButton} onPress={() => cycleEndTime(day)}>
                      <Feather name="clock" size={14} color={colors.brand} />
                      <Text style={styles.timeValue}>{formatTimeDisplay(daySchedule.end)}</Text>
                      <Feather name="chevron-right" size={14} color={colors.textTertiary} />
                    </Pressable>
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}

        <Pressable
          style={[styles.saveWrapper, isSaving && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <LinearGradient
            colors={[...colors.gradientBrand]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveButton}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>{t('common.save')}</Text>
            )}
          </LinearGradient>
        </Pressable>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default DoctorSchedule;
