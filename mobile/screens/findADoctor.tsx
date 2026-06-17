import AvailableDoctor from '@/components/AvailableDoctor';
import HomeHeader from '@/components/HomeHeader';
import SearchBar from '@/components/SearchBar';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { DentistProfile } from '@/types/models';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const PLACEHOLDER_DOCTOR_IMG: ImageSourcePropType = require('../assets/images/girldoctor.png');

const getDoctorImage = (profileImage: string | null): ImageSourcePropType =>
  profileImage ? { uri: profileImage } : PLACEHOLDER_DOCTOR_IMG;

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      paddingHorizontal: 20,
    },
    headerContainer: {
      marginBottom: 16,
    },
    content: {
      flex: 1,
    },

    recommendedHeading: {
      ...typography.h3,
      color: c.textPrimary,
      marginTop: 16,
      marginBottom: 12,
      fontFamily: fontFamily.semiBold,
    },

    recommendedCard: {
      flexDirection: 'row',
      borderRadius: 20,
      padding: 16,
      alignItems: 'center',
      marginBottom: 24,
    },
    recommendedImage: {
      width: 92,
      height: 92,
      borderRadius: 16,
      backgroundColor: 'rgba(255,255,255,0.3)',
    },
    recommendedInfo: {
      flex: 1,
      marginStart: 16,
    },
    recommendedBadge: {
      alignSelf: 'flex-start',
      backgroundColor: 'rgba(255,255,255,0.25)',
      borderRadius: 100,
      paddingHorizontal: 10,
      paddingVertical: 3,
      marginBottom: 6,
    },
    recommendedBadgeText: {
      fontFamily: fontFamily.semiBold,
      fontSize: 11,
      color: c.textOnBrand,
    },
    recommendedName: {
      ...typography.h4,
      color: c.textOnBrand,
    },
    recommendedSpecialty: {
      ...typography.bodySmall,
      color: 'rgba(255,255,255,0.9)',
      marginTop: 2,
    },
    recommendedMetaRow: {
      flexDirection: 'row',
      marginTop: 6,
    },
    recommendedMeta: {
      ...typography.caption,
      color: 'rgba(255,255,255,0.85)',
    },

    availableSection: {
      marginBottom: 24,
    },
    doctorCard: {
      width: '100%',
      marginBottom: 12,
    },

    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },

    sectionTitle: {
      ...typography.h3,
      color: c.textPrimary,
      fontFamily: fontFamily.semiBold,
    },

    recentSection: {
      marginBottom: 24,
    },

    recentCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: c.border,
    },

    recentDoctorImage: {
      width: 70,
      height: 70,
      borderRadius: 12,
      marginEnd: 12,
    },

    recentDoctorInfo: {
      flex: 1,
    },

    recentDoctorName: {
      ...typography.bodyLarge,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
      marginBottom: 4,
    },

    recentDoctorSpecialty: {
      fontSize: 13,
      color: c.textSecondary,
    },

    detailsButtonContainer: {
      marginStart: 12,
    },

    detailsButton: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 12,
    },

    detailsButtonText: {
      ...typography.label,
      color: c.textOnBrand,
    },
    emptyText: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
      marginVertical: 20,
    },
  });

const FindADoctor = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { doctors, isLoading, fetchDoctors, setSelectedDoctor } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  useEffect(() => {
    fetchDoctors().catch(() => {});
  }, [fetchDoctors]);

  const handleDoctorPress = useCallback(
    (doctor: DentistProfile) => {
      setSelectedDoctor(doctor);
      navigation.navigate('DoctorProfile');
    },
    [navigation, setSelectedDoctor]
  );

  const recommendedDoctor =
    doctors.length > 0
      ? [...doctors].sort((a, b) => (b.years_of_experience ?? 0) - (a.years_of_experience ?? 0))[0]
      : null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerContainer}>
        <HomeHeader
          userName={user?.first_name || 'User'}
          avatarImage={user?.profile_picture_url ? { uri: user.profile_picture_url } : undefined}
        />
      </View>

      <View style={styles.content}>
        <SearchBar onSearch={(q) => fetchDoctors(q).catch(() => {})} />

        {recommendedDoctor && (
          <Animated.View entering={FadeInDown.duration(450)}>
            <Text style={styles.recommendedHeading}>{t('doctors.highestRated')}</Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleDoctorPress(recommendedDoctor)}
            >
              <LinearGradient
                colors={[...colors.gradientBrand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.recommendedCard}
              >
                <Image
                  source={getDoctorImage(
                    recommendedDoctor.profile_image_url ?? recommendedDoctor.profile_image
                  )}
                  style={styles.recommendedImage}
                  resizeMode="cover"
                />
                <View style={styles.recommendedInfo}>
                  <View style={styles.recommendedBadge}>
                    <Text style={styles.recommendedBadgeText}>★ {t('doctors.highestRated')}</Text>
                  </View>
                  <Text style={styles.recommendedName}>
                    Dr. {recommendedDoctor.dentist_first_name} {recommendedDoctor.dentist_last_name}
                  </Text>
                  <Text style={styles.recommendedSpecialty}>
                    {recommendedDoctor.specialty || t('common.dentalSpecialist')}
                  </Text>
                  <View style={styles.recommendedMetaRow}>
                    <Text style={styles.recommendedMeta}>
                      {recommendedDoctor.years_of_experience
                        ? `${recommendedDoctor.years_of_experience}+ yrs experience`
                        : 'Verified dentist'}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        <View style={styles.availableSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('home.availableDoctors')}</Text>
          </View>

          {isLoading ? (
            <ActivityIndicator size="large" color="#06B6D4" style={{ marginVertical: 20 }} />
          ) : doctors.length === 0 ? (
            <Text style={styles.emptyText}>{t('home.noDoctorsAvailable')}</Text>
          ) : (
            <View>
              {doctors.map((doctor) => (
                <AvailableDoctor
                  key={doctor.id}
                  name={`Dr. ${doctor.dentist_first_name} ${doctor.dentist_last_name}`}
                  specialty={doctor.specialty || t('common.dentalSpecialist')}
                  profileImage={getDoctorImage(doctor.profile_image_url ?? doctor.profile_image)}
                  availabilityDates={[t('home.mon'), t('home.wed'), t('home.fri')]}
                  containerStyle={styles.doctorCard}
                  onImagePress={() => handleDoctorPress(doctor)}
                />
              ))}
            </View>
          )}
        </View>
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
};

export default FindADoctor;
