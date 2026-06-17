import Header from '@/components/Header';
import { getArticlesByCategory } from '@/constants/articles';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const BRUSH_SECONDS = 120;

const BRUSH_ZONES = [
  { label: 'Bottom Left', emoji: '🦷' },
  { label: 'Bottom Right', emoji: '🦷' },
  { label: 'Top Left', emoji: '✨' },
  { label: 'Top Right', emoji: '🌟' },
];

const TOOTH_FACTS = [
  {
    id: 1,
    fact: 'Your tooth enamel is the hardest thing in your whole body — even harder than your bones!',
    colors: ['#0EA5E9', '#0284C7'] as const,
    emoji: '💪',
  },
  {
    id: 2,
    fact: 'No two people have the same teeth. Your smile is just like a fingerprint — one of a kind!',
    colors: ['#10B981', '#059669'] as const,
    emoji: '🔍',
  },
  {
    id: 3,
    fact: 'You will spend about 38 days of your life brushing your teeth. Make every brush count!',
    colors: ['#F59E0B', '#D97706'] as const,
    emoji: '⏰',
  },
  {
    id: 4,
    fact: 'Sharks grow new teeth their whole lives, but you only get one adult set — take care of it!',
    colors: ['#8B5CF6', '#7C3AED'] as const,
    emoji: '🦈',
  },
];

const SMILE_SQUAD = [
  {
    id: 1,
    name: 'Toothie',
    icon: '🦷',
    color: '#0EA5E9',
    tip: 'Brush me twice a day for two whole minutes — morning and night!',
  },
  {
    id: 2,
    name: 'Pastey',
    icon: '🧴',
    color: '#10B981',
    tip: 'Use just a pea-sized squeeze of me. A little goes a long way!',
  },
  {
    id: 3,
    name: 'Flossy',
    icon: '🧵',
    color: '#F59E0B',
    tip: 'Slide me gently between your teeth to chase hiding sugar bugs!',
  },
  {
    id: 4,
    name: 'Splash',
    icon: '💧',
    color: '#8B5CF6',
    tip: 'Drink me after snacks! Water washes the sugar away from your teeth.',
  },
];

const pad = (n: number) => String(n).padStart(2, '0');

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 16,
      paddingBottom: 40,
    },
    bannerContainer: {
      marginBottom: spacing.lg,
      borderRadius: 20,
      overflow: 'hidden',
    },
    bannerGradient: {
      padding: 20,
      minHeight: 160,
    },
    bannerContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    bannerTextContainer: {
      flex: 1,
      paddingRight: 12,
    },
    bannerTitle: {
      ...typography.h2,
      color: '#FFFFFF',
      marginBottom: 8,
    },
    bannerDescription: {
      ...typography.body,
      color: '#FFFFFF',
      marginBottom: 16,
      opacity: 0.9,
    },
    startButton: {
      backgroundColor: c.surface,
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 20,
      alignSelf: 'flex-start',
    },
    startButtonText: {
      ...typography.buttonSmall,
      color: '#0095CF',
    },
    bannerImageContainer: {
      width: 104,
      height: 104,
      borderRadius: 52,
      overflow: 'hidden',
      backgroundColor: 'rgba(255,255,255,0.25)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    bannerImage: {
      width: 92,
      height: 92,
      borderRadius: 46,
    },
    timerCard: {
      backgroundColor: c.backgroundSecondary,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: c.borderCard,
      padding: spacing.xl,
      marginBottom: spacing.xxl,
    },
    timerHeader: {
      marginBottom: spacing.lg,
    },
    timerTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: 4,
    },
    timerSubtitle: {
      ...typography.bodySmall,
      color: c.textSecondary,
    },
    timerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xl,
    },
    timerCircleWrap: {
      width: 110,
      height: 110,
      borderRadius: 55,
      overflow: 'hidden',
    },
    timerCircle: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    timerText: {
      fontFamily: fontFamily.bold,
      fontSize: 28,
      lineHeight: 34,
      color: '#FFFFFF',
    },
    timerLabel: {
      ...typography.caption,
      color: 'rgba(255,255,255,0.85)',
    },
    timerRight: {
      flex: 1,
    },
    progressTrack: {
      height: 8,
      borderRadius: 4,
      backgroundColor: c.border,
      overflow: 'hidden',
      marginBottom: spacing.md,
    },
    progressFill: {
      height: '100%',
      borderRadius: 4,
      backgroundColor: '#04CF9E',
    },
    zoneDots: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    zoneDot: {
      flex: 1,
      height: 6,
      borderRadius: 3,
      backgroundColor: c.border,
    },
    zoneDotActive: {
      backgroundColor: '#0EA5E9',
    },
    zoneDotCurrent: {
      backgroundColor: '#04CF9E',
    },
    timerButton: {
      borderRadius: spacing.buttonRadius,
      overflow: 'hidden',
    },
    timerButtonGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingVertical: 12,
    },
    timerButtonText: {
      ...typography.buttonSmall,
      color: '#FFFFFF',
    },
    section: {
      marginBottom: spacing.xxl,
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
    },
    sectionSubtitle: {
      ...typography.bodySmall,
      color: c.textSecondary,
      marginTop: 2,
      marginBottom: spacing.lg,
    },
    storiesScroll: {
      gap: 14,
      paddingRight: spacing.lg,
    },
    storyCard: {
      width: 230,
      backgroundColor: c.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: c.borderCard,
      overflow: 'hidden',
    },
    storyImage: {
      width: '100%',
      height: 120,
      backgroundColor: c.borderLight,
    },
    storyInfo: {
      padding: spacing.md,
    },
    storyTagPill: {
      alignSelf: 'flex-start',
      backgroundColor: '#FEF3C7',
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: spacing.pillRadius,
      marginBottom: spacing.sm,
    },
    storyTagText: {
      fontFamily: fontFamily.semiBold,
      fontSize: 11,
      color: '#B45309',
    },
    storyTitle: {
      ...typography.label,
      color: c.textPrimary,
      lineHeight: 20,
      marginBottom: spacing.sm,
    },
    storyMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    storyMeta: {
      ...typography.caption,
      color: c.textTertiary,
    },
    factsScroll: {
      gap: 12,
      paddingRight: spacing.lg,
    },
    factCard: {
      width: 250,
      borderRadius: 18,
      padding: spacing.xl,
    },
    factEmoji: {
      fontSize: 32,
      marginBottom: spacing.md,
    },
    factText: {
      ...typography.body,
      color: '#FFFFFF',
      lineHeight: 22,
      fontFamily: fontFamily.medium,
    },
    friendsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: spacing.lg,
    },
    friendCard: {
      alignItems: 'center',
      width: '22%',
    },
    friendAvatar: {
      width: '100%',
      aspectRatio: 1,
      borderRadius: 18,
      backgroundColor: c.backgroundSecondary,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    friendIcon: {
      fontSize: 30,
    },
    friendName: {
      fontFamily: fontFamily.semiBold,
      fontSize: 12,
      lineHeight: 16,
      color: c.textPrimary,
      textAlign: 'center',
    },
    tipBubble: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: 18,
      borderWidth: 1.5,
      padding: spacing.lg,
      gap: spacing.md,
    },
    tipBubbleArrow: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tipBubbleEmoji: {
      fontSize: 26,
    },
    tipBubbleContent: {
      flex: 1,
    },
    tipBubbleName: {
      fontFamily: fontFamily.bold,
      fontSize: 13,
      marginBottom: 2,
    },
    tipBubbleText: {
      ...typography.bodySmall,
      color: c.textSecondary,
      lineHeight: 20,
    },
  });

const BrushTimerInner = ({ styles, colors }: { styles: any; colors: any }) => {
  const [secondsLeft, setSecondsLeft] = useState(BRUSH_SECONDS);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const bounce = useSharedValue(1);

  useEffect(() => {
    if (running) {
      bounce.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      bounce.value = withSpring(1);
    }
  }, [running, bounce]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const bounceStyle = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));

  const elapsed = BRUSH_SECONDS - secondsLeft;
  const zoneIndex = Math.min(Math.floor(elapsed / 30), 3);
  const progress = elapsed / BRUSH_SECONDS;

  const handlePress = () => {
    if (running) {
      setRunning(false);
      return;
    }
    if (finished || secondsLeft === 0) {
      setSecondsLeft(BRUSH_SECONDS);
      setFinished(false);
      setRunning(true);
      return;
    }
    setRunning(true);
  };

  return (
    <View style={styles.timerCard}>
      <View style={styles.timerHeader}>
        <Text style={styles.timerTitle}>2-Minute Brush Challenge</Text>
        <Text style={styles.timerSubtitle}>
          {finished
            ? 'Amazing! Your teeth are sparkling clean! 🎉'
            : running
              ? `Now brushing: ${BRUSH_ZONES[zoneIndex].label} ${BRUSH_ZONES[zoneIndex].emoji}`
              : 'Brush along with the timer — 30 seconds per zone!'}
        </Text>
      </View>

      <View style={styles.timerRow}>
        <Animated.View style={[styles.timerCircleWrap, bounceStyle]}>
          <LinearGradient
            colors={finished ? ['#10B981', '#059669'] : ['#0095CF', '#04CF9E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.timerCircle}
          >
            <Text style={styles.timerText}>
              {pad(Math.floor(secondsLeft / 60))}:{pad(secondsLeft % 60)}
            </Text>
            <Text style={styles.timerLabel}>{finished ? 'All done!' : 'minutes'}</Text>
          </LinearGradient>
        </Animated.View>

        <View style={styles.timerRight}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <View style={styles.zoneDots}>
            {BRUSH_ZONES.map((zone, i) => (
              <View
                key={zone.label}
                style={[
                  styles.zoneDot,
                  i <= zoneIndex && elapsed > 0 && styles.zoneDotActive,
                  i === zoneIndex && running && styles.zoneDotCurrent,
                ]}
              />
            ))}
          </View>
          <TouchableOpacity activeOpacity={0.85} style={styles.timerButton} onPress={handlePress}>
            <LinearGradient
              colors={running ? ['#F59E0B', '#D97706'] : ['#0EA5E9', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.timerButtonGradient}
            >
              <Feather name={running ? 'pause' : 'play'} size={16} color="#fff" />
              <Text style={styles.timerButtonText}>
                {running ? 'Pause' : finished ? 'Brush Again' : 'Start Brushing'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const Children = () => {
  const navigation = useNavigation<any>();
  const kidArticles = getArticlesByCategory(2);
  const [selectedFriend, setSelectedFriend] = useState(SMILE_SQUAD[0]);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Header title={t('children.title')} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(450)} style={styles.bannerContainer}>
          <LinearGradient
            colors={['#0095CF', '#04CF9E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.bannerGradient}
          >
            <View style={styles.bannerContent}>
              <View style={styles.bannerTextContainer}>
                <Text style={styles.bannerTitle}>Daily Mission!</Text>
                <Text style={styles.bannerDescription}>
                  Save the Smile Kingdom! Defeat the sugar bugs with your super brush.
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.startButton}
                  onPress={() => navigation.navigate('DailyMission')}
                >
                  <Text style={styles.startButtonText}>Play Now</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.bannerImageContainer}>
                <Image
                  source={require('../assets/images/happy.png')}
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(450)}>
          <BrushTimerInner styles={styles} colors={colors} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).duration(450)} style={styles.section}>
          <Text style={styles.sectionTitle}>Tooth Tales for Parents & Kids</Text>
          <Text style={styles.sectionSubtitle}>
            Stories and guides to make little smiles stronger
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.storiesScroll}
          >
            {kidArticles.map((article) => (
              <TouchableOpacity
                key={article.id}
                style={styles.storyCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('Article', { articleId: article.id })}
              >
                <Image source={article.image} style={styles.storyImage} resizeMode="cover" />
                <View style={styles.storyInfo}>
                  <View style={styles.storyTagPill}>
                    <Text style={styles.storyTagText}>{article.tag}</Text>
                  </View>
                  <Text style={styles.storyTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <View style={styles.storyMetaRow}>
                    <Feather name="clock" size={12} color={colors.textTertiary} />
                    <Text style={styles.storyMeta}>{article.readTime}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260).duration(450)} style={styles.section}>
          <Text style={styles.sectionTitle}>Did You Know?</Text>
          <Text style={styles.sectionSubtitle}>Wow facts about your amazing teeth</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.factsScroll}
          >
            {TOOTH_FACTS.map((item) => (
              <LinearGradient
                key={item.id}
                colors={item.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.factCard}
              >
                <Text style={styles.factEmoji}>{item.emoji}</Text>
                <Text style={styles.factText}>{item.fact}</Text>
              </LinearGradient>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(340).duration(450)} style={styles.section}>
          <Text style={styles.sectionTitle}>Meet the Smile Squad</Text>
          <Text style={styles.sectionSubtitle}>Tap a friend to hear their best tip</Text>
          <View style={styles.friendsGrid}>
            {SMILE_SQUAD.map((friend) => {
              const isSelected = selectedFriend.id === friend.id;
              return (
                <TouchableOpacity
                  key={friend.id}
                  style={styles.friendCard}
                  activeOpacity={0.8}
                  onPress={() => setSelectedFriend(friend)}
                >
                  <View
                    style={[
                      styles.friendAvatar,
                      isSelected && { borderColor: friend.color, borderWidth: 2.5 },
                    ]}
                  >
                    <Text style={styles.friendIcon}>{friend.icon}</Text>
                  </View>
                  <Text style={[styles.friendName, isSelected && { color: friend.color }]}>
                    {friend.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Animated.View
            key={selectedFriend.id}
            entering={FadeInUp.duration(320)}
            style={[styles.tipBubble, { borderColor: `${selectedFriend.color}55` }]}
          >
            <View style={[styles.tipBubbleArrow, { backgroundColor: `${selectedFriend.color}18` }]}>
              <Text style={styles.tipBubbleEmoji}>{selectedFriend.icon}</Text>
            </View>
            <View style={styles.tipBubbleContent}>
              <Text style={[styles.tipBubbleName, { color: selectedFriend.color }]}>
                {selectedFriend.name} says:
              </Text>
              <Text style={styles.tipBubbleText}>{selectedFriend.tip}</Text>
            </View>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </View>
  );
};

export default Children;
