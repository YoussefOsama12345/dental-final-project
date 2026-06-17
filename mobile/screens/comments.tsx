import Header from '@/components/Header';
import Review from '@/components/Review';
import { useDoctorStore } from '@/store/doctorStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const PLACEHOLDER_PATIENT_IMG: ImageSourcePropType = require('../assets/images/pfpicon.png');

const formatTimeAgo = (isoDate: string): string => {
  const now = new Date();
  const date = new Date(isoDate);
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

const STAR_FILLED = require('../assets/images/star.png');
const STAR_EMPTY = require('../assets/images/star2.png');

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    ratingWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      justifyContent: 'center',
    },
    ratingText: {
      ...typography.h3,
      color: c.textPrimary,
    },
    reviewCount: {
      ...typography.h3,
      color: c.textPrimary,
    },
    menuButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuIcon: {
      width: 24,
      height: 24,
    },
    categoriesSection: {
      marginTop: 0,
      paddingHorizontal: spacing.lg,
    },
    categoriesTitle: {
      ...typography.h3,
      color: c.textPrimary,
      marginBottom: spacing.md,
    },
    categoriesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      flexWrap: 'wrap',
    },
    categoryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.textPrimary,
      borderRadius: spacing.buttonRadius,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    categoryButtonSelected: {
      backgroundColor: c.textPrimary,
      borderColor: c.textPrimary,
    },
    categoryIcon: {
      width: 14,
      height: 14,
      marginRight: 6,
      tintColor: c.textPrimary,
    },
    categoryIconSelected: {
      tintColor: c.surface,
    },
    categoryText: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: c.textPrimary,
    },
    categoryTextSelected: {
      color: c.surface,
    },
    reviewWrapper: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    emptyText: {
      ...typography.body,
      color: c.textTertiary,
      textAlign: 'center',
      marginTop: 30,
      marginBottom: spacing.md,
    },
    writeReviewSection: {
      marginTop: spacing.xxl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: c.border,
    },
    writeReviewTitle: {
      ...typography.h3,
      color: c.textPrimary,
      marginBottom: spacing.md,
    },
    starRow: {
      flexDirection: 'row',
      marginBottom: spacing.md,
      gap: spacing.sm,
    },
    starButton: {
      padding: spacing.xs,
    },
    starImg: {
      width: 28,
      height: 28,
    },
    reviewInput: {
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: spacing.inputRadius,
      padding: 14,
      ...typography.body,
      color: c.textPrimary,
      minHeight: 100,
      marginBottom: spacing.md,
      backgroundColor: c.surface,
    },
    submitButton: {
      backgroundColor: c.brand,
      borderRadius: spacing.buttonRadius,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...typography.button,
      color: c.textOnBrand,
    },
  });

const Comments = () => {
  const navigation = useNavigation();
  const {
    selectedDoctor,
    testimonials,
    isLoadingTestimonials,
    fetchTestimonials,
    createTestimonial,
  } = useDoctorStore();
  const [selectedRating, setSelectedRating] = useState<number | 'all'>('all');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  useEffect(() => {
    if (selectedDoctor) {
      fetchTestimonials(selectedDoctor.id).catch(() => {});
    }
  }, [selectedDoctor, fetchTestimonials]);

  const filteredTestimonials =
    selectedRating === 'all'
      ? testimonials
      : testimonials.filter((t) => t.rating === selectedRating);

  const avgRating =
    testimonials.length > 0
      ? (testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length).toFixed(1)
      : '—';

  const handleSubmit = useCallback(async () => {
    if (!reviewText.trim()) {
      Alert.alert(t('auth.validationError'), t('doctors.reviewPlaceholder'));
      return;
    }
    if (!selectedDoctor) return;
    setIsSubmitting(true);
    try {
      await createTestimonial({
        dentist_id: selectedDoctor.id,
        rating: reviewRating,
        feedback: reviewText.trim(),
      });
      setReviewText('');
      setReviewRating(5);
      Alert.alert(t('common.success'), t('doctors.reviewSubmitted'));
    } catch (e: any) {
      Alert.alert(t('common.error'), e.message || t('common.unexpectedError'));
    } finally {
      setIsSubmitting(false);
    }
  }, [reviewText, reviewRating, selectedDoctor, createTestimonial, t]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Header
        title={
          <View style={styles.ratingWrap}>
            <Text style={styles.ratingText}>{avgRating}</Text>
            <Text style={styles.reviewCount}>
              {' '}
              ({testimonials.length} {t('common.reviews')})
            </Text>
          </View>
        }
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

      <View style={styles.categoriesSection}>
        <Text style={styles.categoriesTitle}>
          {t('doctors.filterBy')} {t('doctors.rating')}
        </Text>
        <View style={styles.categoriesRow}>
          {(['all', 5, 4, 3, 2, 1] as (number | 'all')[]).map((item) => {
            const isSelected = item === selectedRating;
            return (
              <TouchableOpacity
                key={item}
                activeOpacity={0.7}
                style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
                onPress={() => setSelectedRating(item)}
              >
                {item !== 'all' && (
                  <Image
                    source={require('../assets/images/star2.png')}
                    style={[styles.categoryIcon, isSelected && styles.categoryIconSelected]}
                    resizeMode="contain"
                  />
                )}
                <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                  {item === 'all' ? t('common.select') : item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {isLoadingTestimonials ? (
        <ActivityIndicator size="large" color={colors.brand} style={{ marginTop: 30 }} />
      ) : filteredTestimonials.length > 0 ? (
        filteredTestimonials.map((t) => (
          <View key={t.id} style={styles.reviewWrapper}>
            <Review
              userName={t.patient_name || t.patient_username}
              profileImage={PLACEHOLDER_PATIENT_IMG}
              comment={t.feedback || ''}
              likeCount={t.rating}
              timeAgo={formatTimeAgo(t.created_at)}
            />
          </View>
        ))
      ) : (
        <Text style={styles.emptyText}>{t('doctorFlow.noReviews')}</Text>
      )}

      <View style={styles.writeReviewSection}>
        <Text style={styles.writeReviewTitle}>{t('doctors.writeReview')}</Text>

        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              activeOpacity={0.7}
              onPress={() => setReviewRating(star)}
              style={styles.starButton}
            >
              <Image
                source={star <= reviewRating ? STAR_FILLED : STAR_EMPTY}
                style={styles.starImg}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.reviewInput}
          placeholder={t('doctors.reviewPlaceholder')}
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={4}
          value={reviewText}
          onChangeText={setReviewText}
          textAlignVertical="top"
        />

        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>{t('doctors.submitReview')}</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
};

export default Comments;
