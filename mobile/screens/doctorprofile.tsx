import Button from '@/components/Button';
import Header from '@/components/Header';
import Review from '@/components/Review';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { getRelativeTime } from '@/utils/helpers';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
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

const PLACEHOLDER_DOCTOR_IMG: ImageSourcePropType = require('../assets/images/girldoctor.png');
const PLACEHOLDER_PATIENT_IMG: ImageSourcePropType = require('../assets/images/pfpicon.png');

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
    menuButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuIcon: {
      width: 30,
      height: 30,
    },
    content: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: 0,
    },
    profileCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.cardPadding,
      borderWidth: 1,
      borderColor: c.border,
    },
    profileImage: {
      width: 100,
      height: 100,
      borderRadius: spacing.inputRadius,
      marginRight: spacing.lg,
      backgroundColor: '#374151',
    },
    profileInfo: {
      flex: 1,
      justifyContent: 'center',
    },
    profileName: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.sm,
    },
    separator: {
      height: 1,
      backgroundColor: c.border,
      marginBottom: spacing.sm,
    },
    profileSpecialty: {
      ...typography.body,
      color: c.textSecondary,
      marginBottom: spacing.xs,
    },
    profileLocation: {
      ...typography.body,
      color: c.textSecondary,
    },
    statsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: spacing.xl,
      gap: spacing.xl,
    },
    statItem: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: 4,
    },
    statIconContainer: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: '#E0F2FE',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.sm,
    },
    statIcon: {
      width: 30,
      height: 26,
    },
    statNumber: {
      ...typography.h4,
      color: '#06B6D4',
      marginBottom: spacing.xs,
    },
    statLabel: {
      ...typography.caption,
      color: c.textSecondary,
      textAlign: 'center',
      fontSize: 10,
    },
    infoSection: {
      marginTop: spacing.sm,
    },
    sectionTitle: {
      ...typography.h3,
      color: c.textPrimary,
      marginBottom: 5,
    },
    sectionContent: {
      ...typography.body,
      color: c.textSecondary,
    },
    reviewsHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: spacing.xxl,
      marginBottom: spacing.md,
    },
    seeAllLink: {
      ...typography.label,
    },
    noReviews: {
      ...typography.body,
      color: c.textTertiary,
      marginBottom: spacing.md,
    },
    buttonContainer: {
      alignItems: 'center',
      marginBottom: spacing.xl,
      width: '100%',
    },
  });

const DoctorProfile = () => {
  const navigation = useNavigation();
  const { selectedDoctor, testimonials, isLoadingTestimonials, fetchTestimonials } =
    useDoctorStore();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    if (selectedDoctor) {
      fetchTestimonials(selectedDoctor.id).catch(() => {});
    }
  }, [selectedDoctor, fetchTestimonials]);

  const avgRating = useMemo(() => {
    if (testimonials.length === 0) return null;
    const sum = testimonials.reduce((acc, t) => acc + t.rating, 0);
    return (sum / testimonials.length).toFixed(1);
  }, [testimonials]);

  if (!selectedDoctor) {
    return (
      <View style={styles.container}>
        <Header title="Doctor Profile" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      </View>
    );
  }

  const doctorName = `Dr. ${selectedDoctor.dentist_first_name} ${selectedDoctor.dentist_last_name}`;
  const imageUrl = selectedDoctor.profile_image_url ?? selectedDoctor.profile_image;
  const profileImageSrc: ImageSourcePropType = imageUrl
    ? { uri: imageUrl }
    : PLACEHOLDER_DOCTOR_IMG;

  const previewTestimonials = testimonials.slice(0, 2);

  return (
    <View style={styles.container}>
      <Header
        title={doctorName}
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
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <Image source={profileImageSrc} style={styles.profileImage} resizeMode="cover" />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{doctorName}</Text>
            <View style={styles.separator} />
            <Text style={styles.profileSpecialty}>
              {selectedDoctor.specialty || 'Dental Specialist'}
            </Text>
            {selectedDoctor.phone_number ? (
              <Text style={styles.profileLocation}>{selectedDoctor.phone_number}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Image
                source={require('../assets/images/smallicon2.png')}
                style={styles.statIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.statNumber}>
              {selectedDoctor.years_of_experience != null
                ? `${selectedDoctor.years_of_experience}+`
                : '—'}
            </Text>
            <Text style={styles.statLabel}>year experience</Text>
          </View>
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Image
                source={require('../assets/images/star.png')}
                style={styles.statIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.statNumber}>{avgRating ?? '—'}</Text>
            <Text style={styles.statLabel}>rating</Text>
          </View>
          <View style={styles.statItem}>
            <View style={styles.statIconContainer}>
              <Image
                source={require('../assets/images/smallicon4.png')}
                style={styles.statIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.statNumber}>{testimonials.length}</Text>
            <Text style={styles.statLabel}>reviews</Text>
          </View>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>About me</Text>
          <Text style={styles.sectionContent}>
            {selectedDoctor.about_me || 'No information available.'}
          </Text>
        </View>

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Working Time</Text>
          <Text style={styles.sectionContent}>Contact doctor for availability</Text>
        </View>

        <View style={styles.reviewsHeader}>
          <Text style={styles.sectionTitle}>Reviews</Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => (navigation as any).navigate('Comments')}
          >
            <MaskedView maskElement={<Text style={styles.seeAllLink}>See All</Text>}>
              <LinearGradient
                colors={['#06B6D4', '#10B981']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={[styles.seeAllLink, { opacity: 0 }]}>See All</Text>
              </LinearGradient>
            </MaskedView>
          </TouchableOpacity>
        </View>

        {isLoadingTestimonials ? (
          <ActivityIndicator size="small" color={colors.brand} style={{ marginVertical: 12 }} />
        ) : previewTestimonials.length > 0 ? (
          previewTestimonials.map((t) => (
            <Review
              key={t.id}
              userName={t.patient_name || t.patient_username}
              profileImage={PLACEHOLDER_PATIENT_IMG}
              comment={t.feedback || ''}
              likeCount={t.rating}
              timeAgo={getRelativeTime(t.created_at)}
            />
          ))
        ) : (
          <Text style={styles.noReviews}>No reviews yet.</Text>
        )}

        <View style={styles.buttonContainer}>
          <Button
            text="Book Appointment"
            onPress={() => (navigation as any).navigate('BookAppointment')}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default DoctorProfile;
