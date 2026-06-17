import Header from '@/components/Header';
import { useAppointmentStore } from '@/store/appointmentStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { WayOfCommunication } from '@/types/models';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const DURATION_OPTIONS = ['30 minutes', '45 minutes', '60 minutes'];

const durationToApiFormat = (label: string): string => {
  const mins = parseInt(label.split(' ')[0], 10);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    menuButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    menuIcon: { width: 24, height: 24 },
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.bottomBarHeight },
    section: { marginTop: spacing.xxl },
    sectionTitle: { ...typography.h4, color: c.textPrimary, marginBottom: spacing.lg },
    durationField: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.inputRadius,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderWidth: 1,
      borderColor: c.border,
    },
    clockIcon: { width: 20, height: 20, marginRight: spacing.md },
    durationText: {
      flex: 1,
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
    },
    dropdownIcon: { width: 16, height: 16 },
    dropdownIconRotated: { transform: [{ rotate: '180deg' }] },
    dropdownContainer: {
      marginTop: spacing.sm,
      backgroundColor: c.surface,
      borderRadius: spacing.inputRadius,
      borderWidth: 1,
      borderColor: c.border,
      overflow: 'hidden',
      shadowColor: c.black,
      shadowOpacity: 0.1,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 3,
    },
    dropdownOption: {
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    dropdownOptionLast: { borderBottomWidth: 0 },
    dropdownOptionSelected: { backgroundColor: '#ECFDF5' },
    dropdownOptionText: {
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
    },
    dropdownOptionTextSelected: { color: c.success, fontFamily: fontFamily.semiBold },
    communicationCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.inputRadius,
      padding: spacing.lg,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: c.border,
    },
    communicationCardSelected: {
      borderColor: c.brand,
      borderWidth: 2,
      backgroundColor: '#ECFDF5',
    },
    cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: '#E0F2FE',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    cardIcon: { width: 24, height: 24 },
    cardTextContainer: { flex: 1 },
    cardTitle: {
      ...typography.bodyLarge,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
      marginBottom: spacing.xs,
    },
    cardSubtitle: { ...typography.bodySmall, color: c.textSecondary },
    radioButton: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.background,
    },
    radioButtonSelected: { borderColor: c.brand },
    radioButtonInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: c.brand },
    nextButton: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      left: '5%',
      right: '5%',
      width: '90%',
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    nextGradient: {
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xxxl,
      width: '100%',
      alignItems: 'center',
      borderRadius: spacing.buttonRadius,
    },
    nextText: { ...typography.button, color: c.textOnBrand },
  });

const WayCommunication = () => {
  const navigation = useNavigation();
  const { updateBookingDraft } = useAppointmentStore();
  const [selectedMethod, setSelectedMethod] = useState<WayOfCommunication>('Messaging');
  const [selectedDuration, setSelectedDuration] = useState('30 minutes');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const handleNext = () => {
    updateBookingDraft({
      wayOfCommunication: selectedMethod,
      duration: durationToApiFormat(selectedDuration),
    });
    (navigation as any).navigate('PatientDetails');
  };

  return (
    <View style={styles.container}>
      <Header
        title={t('booking.wayOfCommunication')}
        rightComponent={
          <TouchableOpacity activeOpacity={0.7} style={styles.menuButton}>
            <Image
              source={require('../assets/images/3dots.png')}
              style={styles.menuIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('common.select')}</Text>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.durationField}
            onPress={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <Image
              source={require('../assets/images/clock.png')}
              style={styles.clockIcon}
              resizeMode="contain"
            />
            <Text style={styles.durationText}>{selectedDuration}</Text>
            <Image
              source={require('../assets/images/arrow-down.png')}
              style={[styles.dropdownIcon, isDropdownOpen && styles.dropdownIconRotated]}
              resizeMode="contain"
            />
          </TouchableOpacity>
          {isDropdownOpen && (
            <View style={styles.dropdownContainer}>
              {DURATION_OPTIONS.map((option, index) => (
                <TouchableOpacity
                  key={option}
                  activeOpacity={0.7}
                  style={[
                    styles.dropdownOption,
                    selectedDuration === option && styles.dropdownOptionSelected,
                    index === DURATION_OPTIONS.length - 1 && styles.dropdownOptionLast,
                  ]}
                  onPress={() => {
                    setSelectedDuration(option);
                    setIsDropdownOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      selectedDuration === option && styles.dropdownOptionTextSelected,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('booking.wayOfCommunication')}</Text>

          {(
            [
              {
                value: 'Messaging' as WayOfCommunication,
                label: 'Messaging',
                subtitle: 'Chat message with doctor',
                icon: require('../assets/images/smallicon4.png'),
              },
              {
                value: 'Voice Call' as WayOfCommunication,
                label: 'Voice Call',
                subtitle: 'Voice call with doctor',
                icon: require('../assets/images/phone.png'),
              },
              {
                value: 'Video Call' as WayOfCommunication,
                label: 'Video Call',
                subtitle: 'Video call with doctor',
                icon: require('../assets/images/video.png'),
              },
            ] as const
          ).map(({ value, label, subtitle, icon }) => (
            <TouchableOpacity
              key={value}
              activeOpacity={0.7}
              style={[
                styles.communicationCard,
                selectedMethod === value && styles.communicationCardSelected,
              ]}
              onPress={() => setSelectedMethod(value)}
            >
              <View style={styles.cardLeft}>
                <View style={styles.iconContainer}>
                  <Image source={icon} style={styles.cardIcon} resizeMode="contain" />
                </View>
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>{label}</Text>
                  <Text style={styles.cardSubtitle}>{subtitle}</Text>
                </View>
              </View>
              <View
                style={[styles.radioButton, selectedMethod === value && styles.radioButtonSelected]}
              >
                {selectedMethod === value && <View style={styles.radioButtonInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity activeOpacity={0.8} style={styles.nextButton} onPress={handleNext}>
        <LinearGradient
          colors={['#0EA5E9', '#10B981']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.nextGradient}
        >
          <Text style={styles.nextText}>Next</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

export default WayCommunication;
