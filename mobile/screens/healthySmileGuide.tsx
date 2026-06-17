import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import { ARTICLE_CATEGORIES, getArticlesByCategory } from '@/constants/articles';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: 16,
      paddingBottom: 40,
    },
    emptyState: { alignItems: 'center', paddingTop: 60, gap: spacing.md },
    emptyText: { ...typography.body, color: c.textSecondary },
    categoriesGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginTop: 8,
    },
    categoryCard: {
      width: '48%',
      marginBottom: 14,
    },
    categoryTouchable: {
      width: '100%',
    },
    categoryIconContainer: {
      width: '100%',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: c.borderCard,
      paddingVertical: 16,
      paddingHorizontal: 12,
    },
    categoryIcon: {
      width: 110,
      height: 96,
      borderRadius: 14,
      marginBottom: 8,
    },
    categoryTitle: {
      fontFamily: fontFamily.bold,
      fontSize: 13,
      lineHeight: 18,
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: 6,
    },
    countPill: {
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: spacing.pillRadius,
    },
    countText: {
      fontFamily: fontFamily.semiBold,
      fontSize: 11,
    },
  });

const HealthySmileGuide = () => {
  const navigation = useNavigation<any>();
  const [query, setQuery] = useState('');
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const filtered = query
    ? ARTICLE_CATEGORIES.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))
    : ARTICLE_CATEGORIES;

  const handleCategoryPress = (categoryId: number, title: string) => {
    if (title === 'Kids') {
      navigation.navigate('Children');
    } else {
      navigation.navigate('DailyDentalCare', { categoryId });
    }
  };

  return (
    <View style={styles.container}>
      <Header title={t('explore.healthySmile')} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <SearchBar placeholder={t('explore.searchArticles')} onSearch={setQuery} />

        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="search" size={40} color={colors.textTertiary} />
            <Text style={styles.emptyText}>{t('common.noResults')}</Text>
          </View>
        ) : (
          <View style={styles.categoriesGrid}>
            {filtered.map((category, index) => {
              const count = getArticlesByCategory(category.id).length;
              return (
                <Animated.View
                  key={category.id}
                  entering={FadeInDown.delay(60 + index * 70).duration(420)}
                  style={styles.categoryCard}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.categoryTouchable}
                    onPress={() => handleCategoryPress(category.id, category.title)}
                  >
                    <View style={styles.categoryIconContainer}>
                      <Image
                        source={category.image}
                        style={styles.categoryIcon}
                        resizeMode="cover"
                      />
                      <Text style={styles.categoryTitle}>{category.title}</Text>
                      <View style={[styles.countPill, { backgroundColor: `${category.accent}14` }]}>
                        <Text style={[styles.countText, { color: category.accent }]}>
                          {count} {t('explore.articles')}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default HealthySmileGuide;
