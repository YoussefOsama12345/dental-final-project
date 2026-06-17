import AvailableDoctor from '@/components/AvailableDoctor';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { DentistProfile } from '@/types/models';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type Category = 'all' | 'General Dentistry' | 'Cosmetic Dentistry' | 'Implantology';

const PLACEHOLDER_DOCTOR_IMG: ImageSourcePropType = require('../assets/images/girldoctor.png');

const getDoctorImage = (doctor: DentistProfile): ImageSourcePropType => {
  const imageUrl = doctor.profile_image_url ?? doctor.profile_image;
  return imageUrl ? { uri: imageUrl } : PLACEHOLDER_DOCTOR_IMG;
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    content: {
      paddingHorizontal: spacing.lg,
    },
    categoriesTitle: {
      ...typography.h3,
      color: c.textPrimary,
      marginTop: spacing.sm,
      marginBottom: spacing.md,
    },
    categoriesContainer: {
      marginHorizontal: -spacing.lg,
      paddingHorizontal: spacing.lg,
    },
    categoryButton: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: spacing.buttonRadius,
      backgroundColor: c.background,
      borderWidth: 1,
      borderColor: c.textPrimary,
      marginEnd: 10,
    },
    categoryButtonSelected: {
      backgroundColor: c.textPrimary,
      borderColor: c.textPrimary,
    },
    categoryButtonText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: c.textPrimary,
    },
    categoryButtonTextSelected: {
      ...typography.body,
      fontFamily: fontFamily.semiBold,
      color: c.surface,
    },
    doctorsList: {
      marginTop: spacing.lg,
      marginHorizontal: -spacing.lg,
      paddingHorizontal: spacing.lg,
    },
    doctorCardVertical: {
      width: '100%',
      marginRight: 0,
      marginBottom: spacing.md,
    },
    emptyText: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
      marginTop: 40,
    },
  });

const AllDoctors = () => {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const { doctors, isLoading, fetchDoctors, setSelectedDoctor } = useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  useEffect(() => {
    fetchDoctors().catch(() => {});
  }, [fetchDoctors]);

  const handleSearch = useCallback(
    (query: string) => {
      fetchDoctors(query).catch(() => {});
    },
    [fetchDoctors]
  );

  const handleDoctorPress = useCallback(
    (doctor: DentistProfile) => {
      setSelectedDoctor(doctor);
      (navigation as any).navigate('DoctorProfile');
    },
    [navigation, setSelectedDoctor]
  );

  const filteredDoctors =
    selectedCategory === 'all' ? doctors : doctors.filter((d) => d.specialty === selectedCategory);

  return (
    <View style={styles.container}>
      <Header title={t('doctors.allDoctors')} />
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <SearchBar onSearch={handleSearch} />
        <Text style={styles.categoriesTitle}>{t('doctors.specialty')}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
        >
          {(['all', 'General Dentistry', 'Cosmetic Dentistry', 'Implantology'] as Category[]).map(
            (cat) => (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.7}
                style={[
                  styles.categoryButton,
                  selectedCategory === cat && styles.categoryButtonSelected,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={
                    selectedCategory === cat
                      ? styles.categoryButtonTextSelected
                      : styles.categoryButtonText
                  }
                >
                  {cat === 'all' ? t('common.select') : cat}
                </Text>
              </TouchableOpacity>
            )
          )}
        </ScrollView>

        {isLoading ? (
          <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.doctorsList}>
            {filteredDoctors.length > 0 ? (
              filteredDoctors.map((doctor) => (
                <AvailableDoctor
                  key={doctor.id}
                  name={`Dr. ${doctor.dentist_first_name} ${doctor.dentist_last_name}`}
                  specialty={doctor.specialty || t('common.dentalSpecialist')}
                  profileImage={getDoctorImage(doctor)}
                  availabilityDates={[t('home.mon'), t('home.wed'), t('home.fri')]}
                  containerStyle={styles.doctorCardVertical}
                  onImagePress={() => handleDoctorPress(doctor)}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>{t('doctors.noDoctors')}</Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default AllDoctors;
