import { getArticleById, getArticlesByCategory, getCategoryById } from '@/constants/articles';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const ARTICLE_AUDIO = require('@/assets/audio/healthy-teeth-girl1.m4a');

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    scrollContent: { paddingBottom: 50 },
    emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
    emptyText: { ...typography.bodyLarge, color: c.textSecondary },
    emptyLink: { ...typography.label, color: c.brand },
    headerImageContainer: { width: '100%', height: 260 },
    headerImage: { width: '100%', height: '100%' },
    backButton: {
      position: 'absolute',
      top: 52,
      left: 20,
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: 'rgba(0,0,0,0.35)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    topRightIcons: { position: 'absolute', top: 52, right: 20, flexDirection: 'row', gap: 10 },
    iconButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: 'rgba(0,0,0,0.35)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    content: {
      paddingHorizontal: spacing.screenPadding,
      paddingTop: spacing.xxl,
      marginTop: -24,
      backgroundColor: c.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    },
    title: { ...typography.h2, color: c.textPrimary, marginBottom: spacing.lg, lineHeight: 32 },
    metaContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
    tag: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: spacing.pillRadius,
      marginEnd: 12,
    },
    tagText: { fontFamily: fontFamily.semiBold, fontSize: 12 },
    metaText: { ...typography.bodySmall, color: c.textSecondary },
    metaDot: { marginHorizontal: 8, color: c.textSecondary },
    readTime: { ...typography.bodySmall, color: '#04CF9E', fontFamily: fontFamily.medium },
    listenButton: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: c.textPrimary,
      paddingVertical: 14,
      borderRadius: spacing.pillRadius,
      marginBottom: spacing.xxl,
      gap: 10,
    },
    listenButtonText: { ...typography.buttonSmall, color: c.background, fontSize: 15 },
    intro: {
      ...typography.bodyLarge,
      color: c.textPrimary,
      lineHeight: 26,
      marginBottom: spacing.xxl,
      fontFamily: fontFamily.medium,
    },
    sectionHead: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: spacing.sm,
    },
    bodyText: {
      ...typography.body,
      color: c.textSecondary,
      lineHeight: 24,
      marginBottom: spacing.xl,
    },
    tipsCard: {
      backgroundColor: '#F0FDF9',
      borderRadius: spacing.cardRadius,
      padding: spacing.xl,
      marginBottom: spacing.xxl,
      borderWidth: 1,
      borderColor: '#CCFBEF',
    },
    tipsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
    tipsIconWrap: { marginEnd: spacing.sm },
    tipsTitle: { ...typography.h4, color: c.textPrimary },
    tipRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.sm },
    tipBullet: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: '#04CF9E',
      marginTop: 8,
      marginEnd: spacing.md,
    },
    tipText: { ...typography.body, color: c.textSecondary, flex: 1, lineHeight: 22 },
    relatedSection: { marginBottom: spacing.xl },
    relatedTitle: { ...typography.h4, color: c.textPrimary, marginBottom: spacing.lg },
    relatedScroll: { gap: spacing.md, paddingRight: spacing.lg },
    relatedCard: {
      width: 220,
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      borderWidth: 1,
      borderColor: c.borderCard,
      overflow: 'hidden',
    },
    relatedImage: { width: '100%', height: 110 },
    relatedInfo: { padding: spacing.md },
    relatedCardTitle: {
      ...typography.label,
      color: c.textPrimary,
      marginBottom: spacing.xs,
      lineHeight: 20,
    },
    relatedMeta: { ...typography.caption, color: '#04CF9E' },
  });

const Article = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const articleId: string = route.params?.articleId ?? 'daily-healthy-teeth';
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const article = getArticleById(articleId);
  const category = article ? getCategoryById(article.categoryId) : undefined;
  const related = article
    ? getArticlesByCategory(article.categoryId).filter((a) => a.id !== article.id)
    : [];

  const [bookmarked, setBookmarked] = useState(false);
  const player = useAudioPlayer(article?.hasAudio ? ARTICLE_AUDIO : null);
  const status = useAudioPlayerStatus(player);
  const isPlaying = status.playing;
  const hasPlayedOnce = useRef(false);

  useEffect(() => {
    if (!article?.hasAudio) return;
    const prepareAudio = async () => {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        interruptionModeIOS: InterruptionModeIOS.MixWithOthers,
        playsInSilentModeIOS: true,
        interruptionModeAndroid: InterruptionModeAndroid.DuckOthers,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
      try {
        await player.setPlaybackRate(1);
        player.volume = 0;
      } catch {}
    };
    prepareAudio();
  }, [article?.hasAudio, player]);

  const handleListenPress = useCallback(async () => {
    try {
      if (isPlaying) {
        player.pause();
        hasPlayedOnce.current = false;
        return;
      }
      if (!player.isLoaded) {
        Alert.alert(t('common.loading'), t('common.tryAgain'));
        return;
      }
      if (hasPlayedOnce.current) {
        await player.seekTo(0);
      }
      hasPlayedOnce.current = true;
      await player.play();
      let volume = 0;
      const fade = setInterval(() => {
        volume += 0.1;
        if (volume >= 1) {
          player.volume = 1;
          clearInterval(fade);
        } else {
          player.volume = volume;
        }
      }, 30);
    } catch {
      Alert.alert(t('common.error'), t('common.unexpectedError'));
    }
  }, [player, isPlaying]);

  if (!article) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Feather name="file-text" size={48} color={colors.textTertiary} />
          <Text style={styles.emptyText}>{t('common.noResults')}</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.emptyLink}>{t('common.back')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerImageContainer}>
          <Image source={article.image} style={styles.headerImage} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(0,0,0,0.35)', 'transparent', 'rgba(0,0,0,0.25)']}
            style={StyleSheet.absoluteFill}
          />
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons
              name={require('react-native').I18nManager.isRTL ? 'arrow-forward' : 'arrow-back'}
              size={22}
              color="#fff"
            />
          </TouchableOpacity>
          <View style={styles.topRightIcons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setBookmarked((b) => !b)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
        </View>

        <Animated.View entering={FadeInUp.duration(450)} style={styles.content}>
          <Text style={styles.title}>{article.title}</Text>

          <View style={styles.metaContainer}>
            <View style={[styles.tag, { backgroundColor: `${category?.accent ?? '#04CF9E'}1A` }]}>
              <Text style={[styles.tagText, { color: category?.accent ?? '#04CF9E' }]}>
                {article.tag}
              </Text>
            </View>
            <Text style={styles.metaText}>{article.date}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.readTime}>{article.readTime}</Text>
          </View>

          {article.hasAudio && (
            <TouchableOpacity
              style={styles.listenButton}
              onPress={handleListenPress}
              activeOpacity={0.85}
            >
              <Ionicons
                name={isPlaying ? 'stop' : 'volume-high'}
                size={20}
                color={colors.background}
              />
              <Text style={styles.listenButtonText}>
                {isPlaying ? t('chatBot.clearChat') : t('article.readMore')}
              </Text>
            </TouchableOpacity>
          )}

          <Text style={styles.intro}>{article.intro}</Text>

          {article.sections.map((section, index) => (
            <Animated.View key={index} entering={FadeInDown.delay(120 + index * 90).duration(420)}>
              {section.heading ? <Text style={styles.sectionHead}>{section.heading}</Text> : null}
              <Text style={styles.bodyText}>{section.body}</Text>
            </Animated.View>
          ))}

          {article.tips && article.tips.length > 0 && (
            <Animated.View entering={FadeInDown.delay(300).duration(450)} style={styles.tipsCard}>
              <View style={styles.tipsHeader}>
                <View style={styles.tipsIconWrap}>
                  <Feather name="check-circle" size={18} color="#04CF9E" />
                </View>
                <Text style={styles.tipsTitle}>{t('explore.tips')}</Text>
              </View>
              {article.tips.map((tip, i) => (
                <View key={i} style={styles.tipRow}>
                  <View style={styles.tipBullet} />
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </Animated.View>
          )}

          {related.length > 0 && (
            <View style={styles.relatedSection}>
              <Text style={styles.relatedTitle}>{t('article.relatedArticles')}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedScroll}
              >
                {related.map((rel) => (
                  <TouchableOpacity
                    key={rel.id}
                    style={styles.relatedCard}
                    activeOpacity={0.85}
                    onPress={() => navigation.push('Article', { articleId: rel.id })}
                  >
                    <Image source={rel.image} style={styles.relatedImage} resizeMode="cover" />
                    <View style={styles.relatedInfo}>
                      <Text style={styles.relatedCardTitle} numberOfLines={2}>
                        {rel.title}
                      </Text>
                      <Text style={styles.relatedMeta}>{rel.readTime}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
};

export default Article;
