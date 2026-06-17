import Button from '@/components/Button2';
import GradientText from '@/components/GradientText';
import Header from '@/components/Header';
import Input from '@/components/Input';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useUserStore } from '@/store/userStore';
import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

const ProfilePicturePlaceholder = ({
  imageUri,
  onPickImage,
  colors,
}: {
  imageUri: string | null;
  onPickImage: () => void;
  colors: any;
}) => (
  <TouchableOpacity
    style={{ position: 'relative', width: 120, height: 120 }}
    activeOpacity={0.8}
    onPress={onPickImage}
  >
    {imageUri ? (
      <Image source={{ uri: imageUri }} style={{ width: 120, height: 120, borderRadius: 60 }} />
    ) : (
      <View
        style={{
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: colors.borderLight,
          borderWidth: 1,
          borderColor: colors.border,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Ionicons name="person" size={50} color={colors.textTertiary} />
      </View>
    )}
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#04CF9E',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: colors.surface,
      }}
    >
      <Ionicons name="pencil" size={16} color="#fff" />
    </View>
  </TouchableOpacity>
);

const DateInput = ({
  label,
  value,
  onChange,
  placeholder,
  date,
  onDateChange,
  showPicker,
  setShowPicker,
  colors,
}: any) => {
  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selectedDate) {
      onDateChange(selectedDate);
      const formatted = `${selectedDate.getDate().toString().padStart(2, '0')}/${(selectedDate.getMonth() + 1).toString().padStart(2, '0')}/${selectedDate.getFullYear()}`;
      onChange(formatted);
    }
  };

  return (
    <View style={{ width: '100%', marginBottom: 16 }}>
      <Text
        style={{ ...typography.body, color: colors.textSecondary, marginBottom: 8, marginLeft: 5 }}
      >
        {label}
      </Text>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setShowPicker(true)}
        style={{
          width: '100%',
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 12,
        }}
      >
        <Text
          style={{
            flex: 1,
            fontSize: 14,
            color: value ? colors.textPrimary : colors.textTertiary,
            fontFamily: fontFamily.medium,
          }}
        >
          {value || placeholder}
        </Text>
        <Ionicons name="calendar-outline" size={22} color={colors.textTertiary} />
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
    </View>
  );
};

const RoleButton = ({ role, icon, selected, onPress, colors }: any) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={{
      flex: 1,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: selected ? '#04CF9E' : colors.border,
      backgroundColor: colors.surface,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Ionicons name={icon} size={24} color={selected ? '#04CF9E' : colors.textTertiary} />
      <Text style={{ ...typography.body, color: selected ? '#04CF9E' : colors.textSecondary }}>
        {role}
      </Text>
    </View>
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: selected ? '#04CF9E' : colors.border,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {selected && (
        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: '#fff' }} />
      )}
    </View>
  </TouchableOpacity>
);

const LoginLink = ({ navigation, colors, t }: { navigation: any; colors: any; t: any }) => (
  <View style={{ marginTop: 30, alignItems: 'center', marginBottom: 40 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ ...typography.body, color: colors.textSecondary }}>
        {t('auth.alreadyHaveAccount')}
      </Text>
      <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('Login')}>
        <GradientText style={{ ...typography.label }}>{t('auth.signIn')}</GradientText>
      </TouchableOpacity>
    </View>
  </View>
);

const buildUsername = (email: string): string => {
  const base = email
    .split('@')[0]
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${base}${suffix}`.slice(0, 30);
};

const stripPhone = (phone: string): string => phone.replace(/\D/g, '');

const Register = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { register, login, isLoading, error, clearError } = useAuthStore();
  const colors = useThemeColors();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthDateObj, setBirthDateObj] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('patient');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [experience, setExperience] = useState('');
  const [certificate, setCertificate] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      Alert.alert(t('auth.registrationFailed'), error, [
        { text: t('common.ok'), onPress: clearError },
      ]);
    }
  }, [error, clearError]);

  const handleExperienceChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    if (numericValue === '') {
      setExperience('');
      return;
    }
    const num = parseInt(numericValue, 10);
    if (num >= 1 && num <= 50) setExperience(numericValue);
    else if (num > 50) setExperience('50');
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) setProfileImage(result.assets[0].uri);
  };

  const pickCertificate = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) setCertificate(result.assets[0].uri);
  };

  const buildFilePart = (uri: string, name: string) => {
    const ext = uri.split('.').pop()?.toLowerCase() || 'jpg';
    return {
      uri,
      name: `${name}.${ext}`,
      type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
    } as any;
  };

  const handleRegister = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert(t('auth.validationError'), t('auth.enterName'));
      return;
    }
    if (!email.trim()) {
      Alert.alert(t('auth.validationError'), t('auth.invalidEmail'));
      return;
    }
    if (!password.trim()) {
      Alert.alert(t('auth.validationError'), t('auth.enterEmailAndPassword'));
      return;
    }
    if (password.length < 8) {
      Alert.alert(t('auth.validationError'), t('auth.passwordTooShort'));
      return;
    }

    const cleanPhone = stripPhone(phoneNumber);
    if (phoneNumber && cleanPhone.length !== 11) {
      Alert.alert(t('auth.validationError'), t('auth.enterPhone'));
      return;
    }

    if (selectedRole === 'doctor' && !experience.trim()) {
      Alert.alert(t('auth.validationError'), 'Please enter your years of experience.');
      return;
    }

    if (selectedRole === 'doctor' && !certificate) {
      Alert.alert(
        'Academic Credentials',
        'Please upload your academic certificate so we can verify your credentials.'
      );
      return;
    }

    try {
      const username = buildUsername(email);
      await register({
        username,
        email: email.trim(),
        password,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone_number: cleanPhone || undefined,
      });

      await login({ email: email.trim(), password });

      if (profileImage) {
        try {
          await useUserStore.getState().updateProfile({
            profile_picture: buildFilePart(profileImage, 'profile'),
          });
        } catch {}
      }

      if (selectedRole === 'doctor') {
        try {
          const profileData = new FormData();
          if (experience) profileData.append('years_of_experience', experience);
          if (cleanPhone) profileData.append('phone_number', cleanPhone);
          if (certificate) {
            profileData.append('certificate', buildFilePart(certificate, 'certificate'));
          }
          if (profileImage) {
            profileData.append('profile_image', buildFilePart(profileImage, 'profile'));
          }
          await useDoctorStore.getState().createMyProfile(profileData);
          await useAuthStore.getState().checkDoctorStatus();
        } catch (e) {
          Alert.alert(
            'Note',
            'Account created but your doctor profile could not be set up. You can complete it from your profile settings.'
          );
        }
      }

      navigation.navigate('OTP', { email: email.trim(), fromRegister: true });
    } catch {}
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title={t('auth.signUp')}
        titleStyle={{ color: colors.textPrimary, ...typography.display }}
      />
      <ScrollView
        style={{ width: '100%', paddingHorizontal: 30 }}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 10, paddingBottom: 40, width: '100%' }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: 'center', marginTop: 30, marginBottom: 20 }}>
          <ProfilePicturePlaceholder
            imageUri={profileImage}
            onPickImage={pickImage}
            colors={colors}
          />
        </View>

        <View style={{ width: '100%', marginTop: 10 }}>
          <View style={{ width: '100%', marginBottom: 16 }}>
            <Text
              style={{
                ...typography.body,
                color: colors.textSecondary,
                marginBottom: 8,
                marginLeft: 5,
              }}
            >
              {t('auth.registerAs')}
            </Text>
            <View style={{ flexDirection: 'row', width: '100%' }}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <RoleButton
                  role={t('auth.patient')}
                  icon="person-outline"
                  selected={selectedRole === 'patient'}
                  onPress={() => setSelectedRole('patient')}
                  colors={colors}
                />
              </View>
              <View style={{ flex: 1 }}>
                <RoleButton
                  role={t('auth.doctor')}
                  icon="medical-outline"
                  selected={selectedRole === 'doctor'}
                  onPress={() => setSelectedRole('doctor')}
                  colors={colors}
                />
              </View>
            </View>
          </View>

          {selectedRole === 'doctor' && (
            <>
              <Input
                label="Experience"
                value={experience}
                onChange={handleExperienceChange}
                placeholder="Enter years of experience"
                keyboardType="numeric"
              />
              <View style={{ width: '100%', marginBottom: 16 }}>
                <Text
                  style={{
                    ...typography.body,
                    color: colors.textSecondary,
                    marginBottom: 8,
                    marginLeft: 5,
                  }}
                >
                  Academic Credentials
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={pickCertificate}
                  style={{
                    width: '100%',
                    borderRadius: 12,
                    borderWidth: 1,
                    borderStyle: certificate ? 'solid' : 'dashed',
                    borderColor: certificate ? '#04CF9E' : colors.textTertiary,
                    backgroundColor: certificate ? '#ECFDF5' : colors.surface,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 12,
                    paddingVertical: 14,
                    gap: 10,
                  }}
                >
                  <Ionicons
                    name={certificate ? 'checkmark-circle' : 'cloud-upload-outline'}
                    size={22}
                    color={certificate ? '#04CF9E' : colors.textTertiary}
                  />
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 14,
                      fontFamily: fontFamily.medium,
                      color: certificate ? '#047857' : colors.textTertiary,
                    }}
                  >
                    {certificate
                      ? 'Certificate uploaded — tap to change'
                      : 'Upload your dental degree certificate'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <Input
            label={t('auth.firstName')}
            value={firstName}
            onChange={setFirstName}
            placeholder={t('auth.firstNamePlaceholder')}
          />
          <Input
            label={t('auth.lastName')}
            value={lastName}
            onChange={setLastName}
            placeholder={t('auth.lastNamePlaceholder')}
          />
          <Input
            label={t('auth.email')}
            value={email}
            onChange={setEmail}
            placeholder={t('auth.emailPlaceholder')}
            keyboardType="email-address"
          />

          <DateInput
            label="Birth of date"
            value={birthDate}
            onChange={setBirthDate}
            placeholder="DD/MM/YYYY"
            date={birthDateObj}
            onDateChange={setBirthDateObj}
            showPicker={showDatePicker}
            setShowPicker={setShowDatePicker}
            colors={colors}
          />

          <Input
            label={t('auth.phoneNumber')}
            value={phoneNumber}
            onChange={setPhoneNumber}
            placeholder={t('auth.phoneNumberPlaceholder')}
            keyboardType="phone-pad"
          />

          <Input
            label={t('auth.password')}
            value={password}
            onChange={setPassword}
            placeholder={t('auth.passwordPlaceholder')}
            isPassword
          />

          <Button
            title={t('auth.createAccount')}
            onPress={handleRegister}
            loading={isLoading}
            style={{ marginLeft: 20 }}
          />
          <LoginLink navigation={navigation} colors={colors} t={t} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Register;
