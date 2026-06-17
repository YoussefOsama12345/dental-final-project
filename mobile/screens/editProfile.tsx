import Button from '@/components/Button';
import Header from '@/components/Header';
import { useAuthStore } from '@/store/authStore';
import { usePatientStore } from '@/store/patientStore';
import { useUserStore } from '@/store/userStore';
import type { UpdatePatientProfileRequest } from '@/types/api';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    profileSection: {
      alignItems: 'center',
      paddingTop: spacing.md,
      paddingBottom: spacing.sectionGap,
    },
    profileImageContainer: {
      position: 'relative',
      width: 140,
      height: 140,
      alignItems: 'center',
      justifyContent: 'center',
    },
    borderImage: {
      position: 'absolute',
      width: 140,
      height: 140,
      top: 0,
      left: 0,
    },
    profileImage: {
      width: 120,
      height: 120,
      borderRadius: 60,
      zIndex: 1,
    },
    uploadOverlay: {
      position: 'absolute',
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: 'rgba(0,0,0,0.55)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
      paddingHorizontal: 18,
    },
    uploadPercent: {
      ...typography.h3,
      fontFamily: fontFamily.bold,
      color: '#FFFFFF',
      marginBottom: 8,
    },
    uploadBarTrack: {
      width: '100%',
      height: 5,
      borderRadius: 3,
      backgroundColor: 'rgba(255,255,255,0.25)',
      overflow: 'hidden',
    },
    uploadBarFill: {
      height: '100%',
      borderRadius: 3,
      backgroundColor: c.brandAccent,
    },
    editButtonContainer: {
      position: 'absolute',
      bottom: -20,
      alignSelf: 'center',
      width: 50,
      height: 50,
      borderRadius: 28,
      zIndex: 2,
      borderWidth: 3,
      borderColor: c.surface,
      overflow: 'hidden',
    },
    editButton: {
      width: '100%',
      height: '100%',
      borderRadius: 25,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pencilIcon: {
      width: 18,
      height: 18,
      tintColor: c.textOnBrand,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.xs,
      paddingBottom: 120,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
      marginTop: spacing.sectionGap,
    },
    fieldContainer: {
      flex: 1,
    },
    singleFieldContainer: {
      marginTop: spacing.md,
    },
    label: {
      ...typography.body,
      fontFamily: fontFamily.medium,
      color: c.textSecondary,
      marginBottom: spacing.xs,
    },
    nameInput: {
      backgroundColor: c.background,
      borderRadius: spacing.inputRadius,
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
      ...typography.bodyLarge,
      color: c.textPrimary,
      borderWidth: 1,
      borderColor: c.border,
      fontFamily: fontFamily.bold,
    },
    readOnlyInput: {
      backgroundColor: c.borderLight,
      color: c.textTertiary,
    },
    saveButtonContainer: {
      marginTop: 32,
      marginBottom: 32,
      alignItems: 'center',
    },
  });

const EditProfile = () => {
  const { user } = useAuthStore();
  const {
    profile,
    fetchProfile,
    updateProfile: updateUserProfile,
    isLoading: userLoading,
  } = useUserStore();
  const {
    patientProfile,
    fetchMyProfile,
    createProfile: createPatientProfile,
    updateProfile: updatePatientProfile,
    isLoading: patientLoading,
  } = usePatientStore();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const [firstName, setFirstName] = useState(user?.first_name ?? '');
  const [lastName, setLastName] = useState(user?.last_name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  useEffect(() => {
    fetchProfile().catch(() => {});
    fetchMyProfile().catch(() => {});
  }, [fetchProfile, fetchMyProfile]);

  useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name || '');
      setLastName(profile.last_name || '');
      setEmail(profile.email || '');
      setPhoneNumber(profile.phone_number || '');
    }
  }, [profile]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('common.error'), t('editProfile.changePhoto'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setLocalImageUri(result.assets[0].uri);
    }
  };

  const handleUpdate = async () => {
    const rawPhone = phoneNumber.replace(/\D/g, '');
    if (rawPhone && rawPhone.length !== 11) {
      Alert.alert(t('common.error'), t('auth.enterPhone'));
      return;
    }

    setIsSaving(true);
    try {
      const profilePicData: { uri: string; name: string; type: string } | undefined = localImageUri
        ? {
            uri: localImageUri,
            name: localImageUri.split('/').pop() || 'profile.jpg',
            type: `image/${(localImageUri.split('.').pop() || 'jpeg').toLowerCase()}`,
          }
        : undefined;

      if (profilePicData) setUploadProgress(0);

      await updateUserProfile(
        {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone_number: rawPhone || undefined,
          ...(profilePicData ? { profile_picture: profilePicData } : {}),
        },
        profilePicData ? (percent) => setUploadProgress(percent) : undefined
      );

      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const patientData: UpdatePatientProfileRequest = {
        ...(fullName ? { name: fullName } : {}),
        ...(rawPhone ? { phone: rawPhone } : {}),
      };

      if (patientProfile) {
        await updatePatientProfile(patientProfile.id, patientData);
      } else if (fullName) {
        await createPatientProfile({
          name: fullName,
          ...(rawPhone ? { phone: rawPhone } : {}),
        });
      }

      // New photo is now persisted and synced into the auth store, so it
      // refreshes everywhere (home header, profile, etc.). Drop the local copy.
      setLocalImageUri(null);
      Alert.alert(t('common.success'), t('editProfile.profileUpdated'));
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message ?? t('editProfile.updateFailed'));
    } finally {
      setIsSaving(false);
      setUploadProgress(null);
    }
  };

  const profilePicture =
    localImageUri ??
    profile?.profile_picture_url ??
    profile?.profile_picture ??
    user?.profile_picture_url ??
    user?.profile_picture ??
    null;
  const isLoading = isSaving || userLoading || patientLoading;

  return (
    <View style={styles.container}>
      <Header title={t('editProfile.title')} />

      <View style={styles.profileSection}>
        <View style={styles.profileImageContainer}>
          <Image
            source={require('../assets/images/border.png')}
            style={styles.borderImage}
            resizeMode="contain"
          />
          <Image
            source={
              profilePicture ? { uri: profilePicture } : require('../assets/images/profileicon.png')
            }
            style={styles.profileImage}
            resizeMode="cover"
          />
          {uploadProgress !== null && (
            <View style={styles.uploadOverlay}>
              <Text style={styles.uploadPercent}>{uploadProgress}%</Text>
              <View style={styles.uploadBarTrack}>
                <View style={[styles.uploadBarFill, { width: `${uploadProgress}%` }]} />
              </View>
            </View>
          )}
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.editButtonContainer}
            onPress={pickImage}
            disabled={uploadProgress !== null}
          >
            <LinearGradient
              colors={['#06B6D4', '#10B981']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.editButton}
            >
              <Image
                source={require('../assets/images/pencil.png')}
                style={styles.pencilIcon}
                resizeMode="contain"
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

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
              style={styles.nameInput}
              placeholder={t('auth.firstNamePlaceholder')}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>{t('auth.lastName')}</Text>
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              style={styles.nameInput}
              placeholder={t('auth.lastNamePlaceholder')}
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.label}>{t('auth.email')}</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            style={[styles.nameInput, styles.readOnlyInput]}
            placeholder={t('auth.emailPlaceholder')}
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            editable={false}
          />
        </View>

        <View style={styles.singleFieldContainer}>
          <Text style={styles.label}>{t('auth.phoneNumber')}</Text>
          <TextInput
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            style={styles.nameInput}
            placeholder={t('auth.phoneNumberPlaceholder')}
            placeholderTextColor="#9CA3AF"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.saveButtonContainer}>
          <Button text={t('common.update')} onPress={handleUpdate} loading={isLoading} />
        </View>
      </ScrollView>
    </View>
  );
};

export default EditProfile;
