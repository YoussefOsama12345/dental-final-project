import { useDoctorStore } from '@/store/doctorStore';
import { useTranslation } from 'react-i18next';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { getRelativeTime, getInitials } from '@/utils/helpers';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const StarIcon = ({ filled, size = 14 }: { filled: boolean; size?: number }) => (
  <Feather
    name="star"
    size={size}
    color={filled ? '#F59E0B' : '#D1D5DB'}
    style={filled ? { color: '#F59E0B' } : undefined}
  />
);

const renderStars = (rating: number, size = 14) => {
  return Array.from({ length: 5 }, (_, i) => (
    <StarIcon key={i} filled={i < Math.round(rating)} size={size} />
  ));
};

const FILTERS = ['All', '5', '4', '3', '2', '1'] as const;

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    headerBar: {
      paddingHorizontal: spacing.screenPadding,
      paddingVertical: spacing.lg,
      backgroundColor: c.surface,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    headerTitle: {
      ...typography.h2,
      color: c.textPrimary,
      textAlign: 'center',
    },
    loadingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    listContent: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.xxl,
    },
    heroCard: {
      borderRadius: spacing.cardRadius,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: c.borderCard,
      marginBottom: spacing.xxl,
    },
    heroGradient: {
      alignItems: 'center',
      paddingVertical: spacing.xxxl,
      paddingHorizontal: spacing.cardPadding,
    },
    heroRating: {
      fontFamily: fontFamily.bold,
      fontSize: 48,
      lineHeight: 56,
      color: c.textPrimary,
      marginBottom: spacing.sm,
    },
    heroStars: {
      flexDirection: 'row',
      gap: spacing.xs,
      marginBottom: spacing.md,
    },
    heroCaption: {
      ...typography.body,
      color: c.textSecondary,
    },
    distributionContainer: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.xxl,
      gap: spacing.md,
    },
    distributionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    distributionLabel: {
      ...typography.label,
      color: c.textPrimary,
      width: 14,
      textAlign: 'center',
    },
    barContainer: {
      flex: 1,
      height: 8,
      backgroundColor: c.borderLight,
      borderRadius: 4,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      borderRadius: 4,
      minWidth: 4,
    },
    distributionCount: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: c.textSecondary,
      width: 28,
      textAlign: 'right',
    },
    filterContainer: {
      gap: spacing.sm,
      paddingBottom: spacing.xxl,
    },
    filterPill: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.borderCard,
      borderRadius: spacing.pillRadius,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      backgroundColor: c.surface,
    },
    filterPillSelected: {
      backgroundColor: c.textPrimary,
      borderColor: c.textPrimary,
    },
    filterStar: {
      marginRight: spacing.xs,
    },
    filterText: {
      ...typography.label,
      color: c.textPrimary,
    },
    filterTextSelected: {
      color: c.surface,
    },
    reviewCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.cardPadding,
      marginBottom: spacing.md,
    },
    reviewHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    reviewLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    avatarCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontFamily: fontFamily.bold,
      fontSize: 14,
      color: c.textOnBrand,
    },
    patientName: {
      ...typography.label,
      color: c.textPrimary,
    },
    timeText: {
      ...typography.caption,
      color: c.textTertiary,
    },
    reviewStars: {
      flexDirection: 'row',
      gap: 2,
      marginBottom: spacing.sm,
    },
    feedbackText: {
      ...typography.body,
      color: c.textSecondary,
    },
    emptyContainer: {
      alignItems: 'center',
      paddingVertical: 60,
      gap: spacing.md,
    },
    emptyTitle: {
      ...typography.h4,
      color: c.textPrimary,
    },
    emptySubtitle: {
      ...typography.body,
      color: c.textSecondary,
      textAlign: 'center',
    },
    bottomSpacer: {
      height: 120,
    },
  });

const DoctorReviews = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { myReviews, isLoadingReviews, fetchMyReviews, doctorStats } = useDoctorStore();
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [refreshing, setRefreshing] = useState(false);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    fetchMyReviews().catch(() => {});
  }, [fetchMyReviews]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyReviews().catch(() => {});
    setRefreshing(false);
  }, [fetchMyReviews]);

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    myReviews.forEach((r) => {
      const rounded = Math.round(r.rating) as keyof typeof counts;
      if (counts[rounded] !== undefined) counts[rounded]++;
    });
    return counts;
  }, [myReviews]);

  const maxDistribution = useMemo(
    () => Math.max(...Object.values(distribution), 1),
    [distribution]
  );

  const filteredReviews = useMemo(() => {
    if (selectedFilter === 'All') return myReviews;
    return myReviews.filter((r) => Math.round(r.rating) === Number(selectedFilter));
  }, [myReviews, selectedFilter]);

  const avgRating = doctorStats.avgRating || 0;
  const totalReviews = doctorStats.totalReviews || myReviews.length;

  const renderReviewItem = useCallback(
    ({ item }: { item: (typeof myReviews)[0] }) => {
      const initials = getInitials(item.patient_name);
      return (
        <View style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View style={styles.reviewLeft}>
              <LinearGradient
                colors={['#0095CF', '#04CF9E'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarCircle}
              >
                <Text style={styles.avatarText}>{initials}</Text>
              </LinearGradient>
              <Text style={styles.patientName}>{item.patient_name}</Text>
            </View>
            <Text style={styles.timeText}>{getRelativeTime(item.created_at)}</Text>
          </View>
          <View style={styles.reviewStars}>{renderStars(item.rating, 14)}</View>
          <Text style={styles.feedbackText}>{item.feedback || ''}</Text>
        </View>
      );
    },
    [styles]
  );

  const keyExtractor = useCallback((item: (typeof myReviews)[0]) => String(item.id), []);

  const ListHeader = (
    <>
      <View style={styles.heroCard}>
        <LinearGradient
          colors={['#F0FDFA', colors.surface] as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <Text style={styles.heroRating}>{avgRating.toFixed(1)}</Text>
          <View style={styles.heroStars}>{renderStars(avgRating, 22)}</View>
          <Text style={styles.heroCaption}>
            Based on {totalReviews} {t('common.reviews')}
          </Text>
        </LinearGradient>
      </View>

      <View style={styles.distributionContainer}>
        {([5, 4, 3, 2, 1] as const).map((star) => (
          <View key={star} style={styles.distributionRow}>
            <Text style={styles.distributionLabel}>{star}</Text>
            <Feather name="star" size={12} color="#F59E0B" />
            <View style={styles.barContainer}>
              <LinearGradient
                colors={['#0095CF', '#04CF9E'] as const}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.barFill,
                  { width: `${(distribution[star] / maxDistribution) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.distributionCount}>{distribution[star]}</Text>
          </View>
        ))}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        {FILTERS.map((filter) => {
          const isSelected = selectedFilter === filter;
          return (
            <Pressable
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[styles.filterPill, isSelected && styles.filterPillSelected]}
            >
              <Feather
                name="star"
                size={12}
                color={isSelected ? colors.surface : colors.textPrimary}
                style={styles.filterStar}
              />
              <Text style={[styles.filterText, isSelected && styles.filterTextSelected]}>
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </>
  );

  const ListEmpty = (
    <View style={styles.emptyContainer}>
      <Feather name="message-circle" size={48} color={colors.textTertiary} />
      <Text style={styles.emptyTitle}>{t('doctorFlow.noReviews')}</Text>
      <Text style={styles.emptySubtitle}>
        {selectedFilter === 'All'
          ? 'You have not received any reviews yet.'
          : `No ${selectedFilter}-star reviews yet.`}
      </Text>
    </View>
  );

  if (isLoadingReviews && myReviews.length === 0) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>{t('doctorFlow.reviews')}</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.headerBar}>
        <Text style={styles.headerTitle}>{t('doctorFlow.reviews')}</Text>
      </View>
      <FlatList
        data={filteredReviews}
        renderItem={renderReviewItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<View style={styles.bottomSpacer} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.brand}
            colors={[colors.brand]}
          />
        }
      />
    </View>
  );
};

export default DoctorReviews;
