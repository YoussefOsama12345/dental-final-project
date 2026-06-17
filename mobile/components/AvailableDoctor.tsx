import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  I18nManager,
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

type AvailableDoctorProps = {
  name: string;
  specialty: string;
  rating?: string;
  reviews?: string;
  profileImage: ImageSourcePropType;
  availabilityDates?: string[];
  containerStyle?: ViewStyle;
  /** Pressing anywhere on the card (kept name for backwards compatibility). */
  onImagePress?: () => void;
  /** Pressing the Book CTA. Falls back to onImagePress. */
  onBookPress?: () => void;
  hideStarIcon?: boolean;
};

const AvailableDoctor = ({
  name,
  specialty,
  rating,
  reviews,
  profileImage,
  availabilityDates,
  containerStyle,
  onImagePress,
  onBookPress,
  hideStarIcon = false,
}: AvailableDoctorProps) => {
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const handleCardPress = onImagePress;
  const handleBook = onBookPress ?? onImagePress;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={handleCardPress}
      disabled={!handleCardPress}
      style={[styles.doctorCard, containerStyle]}
    >
      <View style={styles.doctorCardContent}>
        <View style={styles.avatarWrapper}>
          <Image source={profileImage} style={styles.doctorProfileImage} resizeMode="cover" />
          <View style={styles.onlineDot} />
        </View>

        <View style={styles.doctorInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.doctorName} numberOfLines={1}>
              {name}
            </Text>
            {rating ? (
              <View style={styles.ratingBadge}>
                {!hideStarIcon && <Feather name="star" size={11} color={colors.warning} />}
                <Text style={styles.ratingText}>{rating}</Text>
                {reviews ? <Text style={styles.reviewsText}>({reviews})</Text> : null}
              </View>
            ) : null}
          </View>

          <Text style={styles.doctorSpecialty} numberOfLines={1}>
            {specialty}
          </Text>

          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{t('common.availableNow')}</Text>
          </View>
        </View>
      </View>

      {availabilityDates && availabilityDates.length > 0 && (
        <View style={styles.footerRow}>
          <View style={styles.daysRow}>
            {availabilityDates.map((date, index) => (
              <View key={index} style={styles.dayChip}>
                <Text style={styles.dayChipText}>{date}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity activeOpacity={0.85} onPress={handleBook} disabled={!handleBook}>
            <LinearGradient
              colors={[...colors.gradientBrand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.bookButton}
            >
              <Text style={styles.bookButtonText}>{t('common.book')}</Text>
              <Feather
                name={I18nManager.isRTL ? 'arrow-left' : 'arrow-right'}
                size={14}
                color={colors.textOnBrand}
              />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    doctorCard: {
      backgroundColor: c.surface,
      borderRadius: 20,
      padding: spacing.cardPadding,
      borderWidth: 1,
      borderColor: c.border,
    },
    doctorCardContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatarWrapper: {
      position: 'relative',
      marginEnd: 12,
    },
    doctorProfileImage: {
      width: 64,
      height: 64,
      borderRadius: 16,
      backgroundColor: c.backgroundSecondary,
    },
    onlineDot: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: c.success,
      borderWidth: 3,
      borderColor: c.surface,
    },
    doctorInfo: {
      flex: 1,
      justifyContent: 'center',
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    doctorName: {
      ...typography.bodyLarge,
      flexShrink: 1,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
      marginBottom: 3,
    },
    ratingBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      marginStart: 8,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: spacing.pillRadius,
      backgroundColor: c.brandSurface,
      borderWidth: 1,
      borderColor: c.brandSurfaceBorder,
    },
    ratingText: {
      fontSize: 12,
      fontFamily: fontFamily.bold,
      color: c.textPrimary,
    },
    reviewsText: {
      fontSize: 10,
      fontFamily: fontFamily.regular,
      color: c.textTertiary,
    },
    doctorSpecialty: {
      ...typography.caption,
      color: c.textSecondary,
      marginBottom: 8,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statusDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: c.success,
      marginEnd: 6,
    },
    statusText: {
      fontSize: 12,
      fontFamily: fontFamily.semiBold,
      color: c.successText,
    },
    footerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 14,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    daysRow: {
      flexDirection: 'row',
      gap: 6,
      flexShrink: 1,
    },
    dayChip: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: spacing.buttonRadius,
      backgroundColor: c.successSurface,
      borderWidth: 1,
      borderColor: c.successSurfaceBorder,
    },
    dayChipText: {
      fontSize: 11,
      fontFamily: fontFamily.bold,
      color: c.successText,
    },
    bookButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: spacing.pillRadius,
    },
    bookButtonText: {
      fontSize: 13,
      fontFamily: fontFamily.bold,
      color: c.textOnBrand,
    },
  });

export default AvailableDoctor;
