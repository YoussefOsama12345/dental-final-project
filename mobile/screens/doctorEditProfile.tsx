import Header from '@/components/Header';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { UpdateDentistProfileRequest } from '@/types/api';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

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
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.lg,
    },
    avatarSection: {
      alignItems: 'center',
      marginBottom: spacing.sectionGap,
    },
    avatarWrapper: {
      position: 'relative',
      width: 110,
      height: 110,
    },
    avatarImage: {
      width: 110,
      height: 110,
      borderRadius: 55,
      borderWidth: 3,
      borderColor: c.surface,
    },
    avatarPlaceholder: {
      width: 110,
      height: 110,
      borderRadius: 55,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 3,
      borderColor: c.surface,
    },
    cameraButton: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 2,
      borderColor: c.surface,
      overflow: 'hidden',
    },
    cameraGradient: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 17,
    },
    changePhotoText: {
      ...typography.bodySmall,
      color: c.brand,
      fontFamily: fontFamily.medium,
      marginTop: spacing.sm,
    },
    fieldContainer: {
      marginBottom: spacing.lg,
    },
    label: {
      ...typography.label,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
      marginBottom: spacing.sm,
    },
    input: {
      backgroundColor: c.surface,
      borderRadius: spacing.inputRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      paddingHorizontal: spacing.cardPadding,
      paddingVertical: 14,
      ...typography.body,
      color: c.textPrimary,
      fontFamily: fontFamily.medium,
    },
    multilineInput: {
      height: 120,
      textAlignVertical: 'top',
      paddingTop: 14,
    },
    saveWrapper: {
      marginTop: spacing.lg,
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

const DoctorEditProfile = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { myProfile, isLoadingMyProfile, fetchMyProfile, updateMyProfile } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  const [specialty, setSpecialty] = useState('');
  const [aboutMe, setAboutMe] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  useEffect(() => {
    fetchMyProfile().finally(() => setInitialLoadDone(true));
  }, [fetchMyProfile]);

  useEffect(() => {
    if (myProfile) {
      setSpecialty(myProfile.specialty || '');
      setAboutMe(myProfile.about_me || '');
      setYearsOfExperience(
        myProfile.years_of_experience != null ? String(myProfile.years_of_experience) : ''
      );
      setPhoneNumber(myProfile.phone_number || '');
    }
  }, [myProfile]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your photo library.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (imageUri) {
        const formData = new FormData();
        formData.append('specialty', specialty.trim());
        formData.append('about_me', aboutMe.trim());
        if (yearsOfExperience.trim())
          formData.append('years_of_experience', yearsOfExperience.trim());
        formData.append('phone_number', phoneNumber.trim());

        const filename = imageUri.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        formData.append('profile_image', {
          uri: imageUri,
          name: filename,
          type,
        } as any);

        await updateMyProfile(formData);
      } else {
        const data: UpdateDentistProfileRequest = {
          specialty: specialty.trim(),
          about_me: aboutMe.trim(),
          phone_number: phoneNumber.trim(),
        };
        if (yearsOfExperience.trim()) {
          data.years_of_experience = parseInt(yearsOfExperience.trim(), 10);
        }

        await updateMyProfile(data);
      }
      Alert.alert(t('common.success'), t('editProfile.profileUpdated'), [
        { text: t('common.ok'), onPress: () => navigation.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message || t('editProfile.updateFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  const displayImage =
    imageUri || myProfile?.profile_image_url || user?.profile_picture_url || null;

  if (!initialLoadDone && isLoadingMyProfile) {
    return (
      <View style={styles.container}>
        <Header title={t('editProfile.title')} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('editProfile.title')} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.avatarSection} onPress={pickImage}>
          <View style={styles.avatarWrapper}>
            {displayImage ? (
              <Image source={{ uri: displayImage }} style={styles.avatarImage} />
            ) : (
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarPlaceholder}
              >
                <Feather name="user" size={40} color={colors.white} />
              </LinearGradient>
            )}
            <View style={styles.cameraButton}>
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cameraGradient}
              >
                <Feather name="camera" size={14} color={colors.white} />
              </LinearGradient>
            </View>
          </View>
          <Text style={styles.changePhotoText}>{t('editProfile.changePhoto')}</Text>
        </Pressable>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>{t('doctors.specialty')}</Text>
          <TextInput
            style={styles.input}
            value={specialty}
            onChangeText={setSpecialty}
            placeholder="e.g. General Dentistry"
            placeholderTextColor={colors.textTertiary}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>About Me</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={aboutMe}
            onChangeText={setAboutMe}
            placeholder="Write about yourself and your practice..."
            placeholderTextColor={colors.textTertiary}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>{t('doctors.experience')}</Text>
          <TextInput
            style={styles.input}
            value={yearsOfExperience}
            onChangeText={setYearsOfExperience}
            placeholder="e.g. 5"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.label}>{t('auth.phoneNumber')}</Text>
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="e.g. 01234567890"
            placeholderTextColor={colors.textTertiary}
            keyboardType="phone-pad"
          />
        </View>

        <Pressable
          style={[styles.saveWrapper, (isSaving || isLoadingMyProfile) && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={isSaving || isLoadingMyProfile}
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
              <Text style={styles.saveButtonText}>{t('editProfile.saveChanges')}</Text>
            )}
          </LinearGradient>
        </Pressable>

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

export default DoctorEditProfile;
