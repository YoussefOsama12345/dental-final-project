import AvailableDoctor from '@/components/AvailableDoctor';
import GradientText from '@/components/GradientText';
import HomeHeader from '@/components/HomeHeader';
import SearchBar from '@/components/SearchBar';
import { FEATURED_ARTICLE_IDS, getArticleById } from '@/constants/articles';
import { useAuthStore } from '@/store/authStore';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import type { DentistProfile } from '@/types/models';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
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

const articles = FEATURED_ARTICLE_IDS.map((id) => getArticleById(id)).filter(
  (a): a is NonNullable<typeof a> => a != null
);

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: spacing.screenPadding,
      backgroundColor: c.background,
    },

    aiCard: {
      marginTop: spacing.xl,
      borderRadius: 20,
      padding: spacing.xl,
      overflow: 'hidden',
      flexDirection: 'row',
      alignItems: 'center',
    },
    aiCardTitle: {
      color: c.textOnBrand,
      ...typography.h3,
      marginBottom: spacing.xs,
    },
    aiCardDescription: {
      color: 'rgba(255,255,255,0.85)',
      ...typography.bodySmall,
    },
    checkNowButton: {
      marginTop: 14,
      backgroundColor: c.surface,
      paddingVertical: 10,
      borderRadius: 20,
      alignSelf: 'flex-start',
      paddingHorizontal: 16,
    },
    doctorImage: {
      width: 150,
      height: 150,
      marginLeft: -30,
      marginBottom: -30,
    },

    quickActionsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: spacing.xl,
    },
    quickAction: {
      alignItems: 'center',
      width: '23%',
    },
    quickActionIcon: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: c.brandSurface,
      borderWidth: 1,
      borderColor: c.brandSurfaceBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 6,
    },
    quickActionLabel: {
      ...typography.caption,
      color: c.textSecondary,
      textAlign: 'center',
      lineHeight: 14,
    },

    sectionContainer: {
      marginTop: spacing.xxl,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
    },

    doctorCard: {
      width: 280,
      marginEnd: spacing.md,
    },

    emptyDoctors: {
      ...typography.body,
      color: c.textTertiary,
      marginVertical: spacing.xl,
    },

    articlesContainer: {
      gap: 6,
    },
    articleCard: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      backgroundColor: c.surface,
    },
    articleImage: {
      width: 70,
      height: 70,
      borderRadius: spacing.inputRadius,
      marginEnd: 14,
    },
    articleContent: {
      flex: 1,
    },
    articleTitle: {
      ...typography.bodyLarge,
      color: c.textPrimary,
      marginBottom: spacing.xs,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    articleDate: {
      ...typography.caption,
      color: c.textTertiary,
    },
    dot: {
      marginHorizontal: spacing.sm,
      color: c.textTertiary,
      ...typography.caption,
    },
    articleReadTime: {
      color: c.brand,
      ...typography.caption,
    },
  });

const Home = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { doctors, isLoading, fetchDoctors, setSelectedDoctor } = useDoctorStore();
  const [searchQuery, setSearchQuery] = useState('');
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

  const displayName = user
    ? `${user.first_name} ${user.last_name}`.trim() || user.email
    : t('home.greeting');

  const avatarUri = user?.profile_picture_url ?? user?.profile_picture ?? null;
  const avatarSource: ImageSourcePropType | undefined = avatarUri ? { uri: avatarUri } : undefined;

  const displayDoctors = searchQuery
    ? doctors.filter(
        (d) =>
          d.dentist_first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.dentist_last_name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : doctors;

  const featuredDoctors = displayDoctors.slice(0, 3);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <HomeHeader userName={displayName} avatarImage={avatarSource} />

      <View style={{ marginTop: 25 }}>
        <SearchBar onSearch={(q) => setSearchQuery(q)} />
      </View>

      <Animated.View entering={FadeInDown.duration(450)}>
        <LinearGradient
          colors={[...colors.gradientBrand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.aiCard}
        >
          <View style={{ maxWidth: '70%' }}>
            <Text style={styles.aiCardTitle}>{t('home.aiScanTitle')}</Text>
            <Text style={styles.aiCardDescription}>{t('home.aiScanSubtitle')}</Text>
            <TouchableOpacity
              style={styles.checkNowButton}
              onPress={() => navigation.navigate('ModelAi')}
            >
              <GradientText>{t('home.checkNow')}</GradientText>
            </TouchableOpacity>
          </View>

          <Image source={require('@/assets/images/doctor-home.png')} style={styles.doctorImage} />
        </LinearGradient>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(450)} style={styles.quickActionsRow}>
        {(
          [
            { icon: 'file-text', labelKey: 'home.medicalHistory', screen: 'MedicalHistory' },
            { icon: 'calendar', labelKey: 'home.myReservations', screen: 'MyAppointments' },
            { icon: 'book-open', labelKey: 'home.smileGuide', screen: 'HealthySmileGuide' },
            { icon: 'message-circle', labelKey: 'home.aiAssistant', screen: 'DoctorChatBot' },
          ] as const
        ).map((action) => (
          <TouchableOpacity
            key={action.screen}
            style={styles.quickAction}
            activeOpacity={0.75}
            onPress={() => navigation.navigate(action.screen)}
          >
            <View style={styles.quickActionIcon}>
              <Feather name={action.icon} size={20} color={colors.brand} />
            </View>
            <Text style={styles.quickActionLabel}>{t(action.labelKey)}</Text>
          </TouchableOpacity>
        ))}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(450)} style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.availableDoctors')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllDoctors')}>
            <GradientText>{t('common.seeAll')}</GradientText>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <ActivityIndicator size="small" color={colors.brand} style={{ marginVertical: 20 }} />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {featuredDoctors.length > 0 ? (
              featuredDoctors.map((doctor) => (
                <AvailableDoctor
                  key={doctor.id}
                  name={`Dr. ${doctor.dentist_first_name} ${doctor.dentist_last_name}`}
                  specialty={doctor.specialty || t('common.dentalSpecialist')}
                  profileImage={getDoctorImage(doctor.profile_image_url ?? doctor.profile_image)}
                  availabilityDates={[t('home.mon'), t('home.wed'), t('home.fri')]}
                  containerStyle={styles.doctorCard}
                  onImagePress={() => handleDoctorPress(doctor)}
                />
              ))
            ) : (
              <Text style={styles.emptyDoctors}>{t('home.noDoctorsAvailable')}</Text>
            )}
          </ScrollView>
        )}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(220).duration(450)} style={styles.sectionContainer}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.healthySmileGuide')}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('HealthySmileGuide')}>
            <GradientText>{t('common.seeAll')}</GradientText>
          </TouchableOpacity>
        </View>

        <View style={styles.articlesContainer}>
          {articles.map((article) => (
            <TouchableOpacity
              key={article.id}
              style={styles.articleCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('Article', { articleId: article.id })}
            >
              <Image style={styles.articleImage} source={article.image} resizeMode="cover" />
              <View style={styles.articleContent}>
                <Text style={styles.articleTitle} numberOfLines={2}>
                  {article.title}
                </Text>
                <View style={styles.metaRow}>
                  <Text style={styles.articleDate}>{article.date}</Text>
                  <Text style={styles.dot}>•</Text>
                  <GradientText style={styles.articleReadTime}>{article.readTime}</GradientText>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

export default Home;
