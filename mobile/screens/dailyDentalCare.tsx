import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import { getArticlesByCategory, getCategoryById } from '@/constants/articles';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    searchContainer: {
      paddingHorizontal: 16,
      marginBottom: 8,
    },
    content: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: 16,
      paddingBottom: 40,
    },
    categoryBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.cardRadius,
      padding: spacing.lg,
      marginTop: spacing.sm,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    bannerText: { flex: 1, paddingRight: spacing.md },
    bannerTitle: { ...typography.h3, color: c.textPrimary, marginBottom: 4 },
    bannerSubtitle: { ...typography.bodySmall, color: c.textSecondary, marginBottom: 10 },
    countPill: {
      alignSelf: 'flex-start',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: spacing.pillRadius,
    },
    countText: { fontFamily: fontFamily.semiBold, fontSize: 12 },
    bannerImage: { width: 84, height: 84, borderRadius: 18 },
    emptyState: { alignItems: 'center', paddingTop: 60, gap: spacing.md },
    emptyText: { ...typography.body, color: c.textSecondary },
    articleCard: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: c.borderLight,
    },
    articleImage: {
      width: 76,
      height: 76,
      borderRadius: 12,
      marginRight: 12,
      backgroundColor: c.borderLight,
    },
    articleInfo: {
      flex: 1,
    },
    articleTag: {
      fontFamily: fontFamily.semiBold,
      fontSize: 11,
      color: '#0EA5E9',
      marginBottom: 2,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    articleTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: 14,
      color: c.textPrimary,
      lineHeight: 20,
      marginBottom: 6,
    },
    articleMeta: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    articleDate: {
      fontFamily: fontFamily.regular,
      fontSize: 12,
      color: c.textTertiary,
    },
    metaDot: {
      marginHorizontal: 6,
      color: c.textTertiary,
      fontSize: 12,
    },
    articleReadTime: {
      fontFamily: fontFamily.medium,
      fontSize: 12,
      color: '#0EA5E9',
    },
    bookmarkButton: {
      padding: 8,
    },
  });

const CategoryArticles = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const categoryId: number = route.params?.categoryId ?? 1;
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const category = getCategoryById(categoryId);
  const articles = useMemo(() => getArticlesByCategory(categoryId), [categoryId]);
  const [query, setQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  const filtered = query
    ? articles.filter(
        (a) =>
          a.title.toLowerCase().includes(query.toLowerCase()) ||
          a.tag.toLowerCase().includes(query.toLowerCase())
      )
    : articles;

  const toggleBookmark = (id: string) => setBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <View style={styles.container}>
      <Header title={category?.title ?? t('explore.articles')} />

      <View style={styles.searchContainer}>
        <SearchBar placeholder={t('explore.searchArticles')} onSearch={setQuery} />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {category && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.categoryBanner}>
            <View style={styles.bannerText}>
              <Text style={styles.bannerTitle}>{category.title}</Text>
              <Text style={styles.bannerSubtitle}>{category.subtitle}</Text>
              <View style={[styles.countPill, { backgroundColor: `${category.accent}1A` }]}>
                <Text style={[styles.countText, { color: category.accent }]}>
                  {articles.length} articles
                </Text>
              </View>
            </View>
            <Image source={category.image} style={styles.bannerImage} resizeMode="cover" />
          </Animated.View>
        )}

        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="search" size={40} color={colors.textTertiary} />
            <Text style={styles.emptyText}>No articles match your search</Text>
          </View>
        ) : (
          filtered.map((article, index) => (
            <Animated.View
              key={article.id}
              entering={FadeInDown.delay(80 + index * 70).duration(400)}
            >
              <TouchableOpacity
                activeOpacity={0.75}
                style={styles.articleCard}
                onPress={() => navigation.navigate('Article', { articleId: article.id })}
              >
                <Image source={article.image} style={styles.articleImage} resizeMode="cover" />
                <View style={styles.articleInfo}>
                  <Text style={styles.articleTag}>{article.tag}</Text>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <View style={styles.articleMeta}>
                    <Text style={styles.articleDate}>{article.date}</Text>
                    <Text style={styles.metaDot}>•</Text>
                    <Text style={styles.articleReadTime}>{article.readTime}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.bookmarkButton}
                  onPress={() => toggleBookmark(article.id)}
                >
                  <Ionicons
                    name={bookmarks[article.id] ? 'bookmark' : 'bookmark-outline'}
                    size={20}
                    color="#0EA5E9"
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default CategoryArticles;
