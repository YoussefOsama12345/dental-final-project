import { Ionicons } from '@expo/vector-icons';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useAuthStore } from '@/store/authStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { Gender } from '@/types/models';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GENDER_OPTIONS = ['Male', 'Female'] as const;
const AGE_OPTIONS = [
  '18 years',
  '20 years',
  '25 years',
  '30 years',
  '40 years',
  '50 years',
] as const;

const genderToApi = (g: string): Gender => (g === 'Female' ? 'female' : 'male');

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: c.backgroundSecondary },
    ellipsisButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: c.textPrimary,
    },
    content: { flex: 1 },
    contentContainer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.bottomBarHeight },
    row: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xxl },
    fieldContainer: { flex: 1 },
    singleFieldContainer: { marginTop: spacing.lg },
    label: {
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
      marginBottom: spacing.sm,
    },
    problemLabel: { ...typography.h4, color: c.textPrimary, marginBottom: spacing.lg },
    input: {
      backgroundColor: c.surface,
      borderRadius: spacing.inputRadius,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      ...typography.bodyLarge,
      color: c.textPrimary,
      borderWidth: 1,
      borderColor: c.border,
    },
    selectBox: {
      backgroundColor: c.surface,
      borderRadius: spacing.inputRadius,
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: c.border,
    },
    selectText: { ...typography.body, fontFamily: fontFamily.medium, color: c.textPrimary },
    dropdown: {
      marginTop: 4,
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
    dropdownItem: {
      paddingHorizontal: spacing.lg,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    dropdownText: { ...typography.bodyLarge, color: c.textPrimary },
    dropdownTextSelected: { color: c.success },
    textArea: { height: 170 },
    bottomButtonContainer: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      left: '5%',
      right: '5%',
      alignItems: 'center',
    },
  });

const PatientDetails = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { updateBookingDraft } = useAppointmentStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [gender, setGender] = useState('Male');
  const [age, setAge] = useState('20 years');
  const [problem, setProblem] = useState('');
  const [showGenderOptions, setShowGenderOptions] = useState(false);
  const [showAgeOptions, setShowAgeOptions] = useState(false);

  const handleNext = () => {
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!fullName) {
      Alert.alert(t('auth.validationError'), t('auth.enterName'));
      return;
    }
    updateBookingDraft({
      patientName: fullName,
      patientGender: genderToApi(gender),
      patientAge: age,
      notes: problem.trim() || null,
    });
    (navigation as any).navigate('ReviewSummary');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Header
        title={t('doctorFlow.patientDetails')}
        rightComponent={
          <TouchableOpacity style={styles.ellipsisButton}>
            <Ionicons name="ellipsis-horizontal" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.row}>
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>{t('auth.firstName')}</Text>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              style={styles.input}
              placeholder={t('auth.firstNamePlaceholder')}
              placeholderTextColor={colors.textTertiary}
            />
          </View>
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>{t('auth.lastName')}</Text>
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              style={styles.input}
              placeholder={t('auth.lastNamePlaceholder')}
              placeholderTextColor={colors.textTertiary}
            />
          </View>
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.label}>{t('editProfile.gender')}</Text>
          <TouchableOpacity
            style={styles.selectBox}
            activeOpacity={0.8}
            onPress={() => {
              setShowGenderOptions((p) => !p);
              setShowAgeOptions(false);
            }}
          >
            <Text style={styles.selectText}>{gender}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
          {showGenderOptions && (
            <View style={styles.dropdown}>
              {GENDER_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setGender(opt);
                    setShowGenderOptions(false);
                  }}
                >
                  <Text
                    style={[styles.dropdownText, opt === gender && styles.dropdownTextSelected]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.label}>{t('patientInfo.age')}</Text>
          <TouchableOpacity
            style={styles.selectBox}
            activeOpacity={0.8}
            onPress={() => {
              setShowAgeOptions((p) => !p);
              setShowGenderOptions(false);
            }}
          >
            <Text style={styles.selectText}>{age}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
          {showAgeOptions && (
            <View style={styles.dropdown}>
              {AGE_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={styles.dropdownItem}
                  onPress={() => {
                    setAge(opt);
                    setShowAgeOptions(false);
                  }}
                >
                  <Text style={[styles.dropdownText, opt === age && styles.dropdownTextSelected]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.problemLabel}>{t('appointments.notes')}</Text>
          <TextInput
            value={problem}
            onChangeText={setProblem}
            multiline
            textAlignVertical="top"
            style={[styles.input, styles.textArea]}
            placeholder={t('appointments.notesPlaceholder')}
            placeholderTextColor={colors.textTertiary}
          />
        </View>
      </ScrollView>

      <View style={styles.bottomButtonContainer}>
        <Button text={t('booking.next')} onPress={handleNext} />
      </View>
    </SafeAreaView>
  );
};

export default PatientDetails;
