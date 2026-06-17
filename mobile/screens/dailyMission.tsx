import Header from '@/components/Header';
import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
} from 'react-native';

const STEPS = [
  { id: 1, title: 'Get your super brush', icon: '🪥', done: false },
  { id: 2, title: 'Add magic toothpaste', icon: '🧴', done: false },
  { id: 3, title: 'Brush in circles for 2 min', icon: '⏱️', done: false },
  { id: 4, title: 'Defeat the sugar bugs!', icon: '🦷', done: false },
];

const BUG_EMOJI = '🦠';
const BUGS_TO_WIN = 6;

type BugPosition = { id: number; x: number; y: number };

const getRandomPosition = (width: number, height: number): { x: number; y: number } => {
  const padding = 60;
  return {
    x: padding + Math.random() * (width - padding * 2),
    y: padding + Math.random() * (height - padding * 2),
  };
};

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
      paddingHorizontal: 20,
      paddingBottom: 40,
    },
    heroCard: {
      borderRadius: 20,
      padding: 24,
      marginBottom: 28,
      overflow: 'hidden',
    },
    heroTitle: {
      ...typography.h3,
      color: '#FFFFFF',
      marginBottom: 8,
    },
    heroDescription: {
      ...typography.body,
      color: '#FFFFFF',
      opacity: 0.95,
      marginBottom: 16,
    },
    heroImageWrap: {
      width: 80,
      height: 80,
      borderRadius: 40,
      overflow: 'hidden',
      alignSelf: 'flex-end',
    },
    heroImage: {
      width: '100%',
      height: '100%',
    },
    sectionTitle: {
      ...typography.h4,
      color: c.textPrimary,
      marginBottom: 16,
    },
    stepsList: {
      gap: 12,
      marginBottom: 28,
    },
    stepCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    stepNumber: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: '#0095CF',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    stepNumberText: {
      fontFamily: fontFamily.semiBold,
      fontSize: 14,
      color: '#FFFFFF',
    },
    stepIcon: {
      fontSize: 24,
      marginRight: 12,
    },
    stepTitle: {
      ...typography.body,
      fontFamily: fontFamily.semiBold,
      color: c.textPrimary,
      flex: 1,
    },
    startMissionButton: {
      borderRadius: 14,
      overflow: 'hidden',
    },
    startMissionGradient: {
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    startMissionText: {
      ...typography.button,
      color: '#FFFFFF',
    },
    gameScreen: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 8,
    },
    gameInstruction: {
      ...typography.body,
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: 8,
    },
    scoreText: {
      ...typography.h4,
      color: '#0095CF',
      textAlign: 'center',
      marginBottom: 16,
    },
    gameArea: {
      flex: 1,
      minHeight: 320,
      backgroundColor: '#E0F7FA',
      borderRadius: 24,
      borderWidth: 3,
      borderColor: '#0095CF',
      overflow: 'hidden',
      position: 'relative',
    },
    toothBg: {
      position: 'absolute',
      bottom: 24,
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    toothEmoji: {
      fontSize: 56,
      marginBottom: 4,
    },
    toothLabel: {
      fontFamily: fontFamily.semiBold,
      fontSize: 14,
      color: c.textPrimary,
    },
    bug: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(255,255,255,0.9)',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: '#F59E0B',
    },
    bugEmoji: {
      fontSize: 28,
    },
    winContainer: {
      marginTop: 24,
      alignItems: 'center',
      padding: 20,
      backgroundColor: '#F0FDF4',
      borderRadius: 20,
      borderWidth: 2,
      borderColor: '#10B981',
    },
    winEmoji: {
      fontSize: 56,
      marginBottom: 12,
    },
    winTitle: {
      ...typography.h3,
      color: '#059669',
      marginBottom: 4,
    },
    winSubtitle: {
      ...typography.body,
      color: '#047857',
      marginBottom: 20,
    },
    playAgainBtn: {
      borderRadius: 14,
      overflow: 'hidden',
      marginBottom: 12,
      width: '100%',
      maxWidth: 200,
    },
    playAgainGradient: {
      paddingVertical: 14,
      alignItems: 'center',
    },
    playAgainText: {
      ...typography.button,
      color: '#FFFFFF',
    },
    backToMissionBtn: {
      paddingVertical: 10,
      paddingHorizontal: 20,
    },
    backToMissionText: {
      ...typography.label,
      color: '#0095CF',
    },
  });

const DailyMission = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [score, setScore] = useState(0);
  const [gameArea, setGameArea] = useState({ width: 300, height: 320 });
  const [bugs, setBugs] = useState<BugPosition[]>([]);
  const [nextId, setNextId] = useState(0);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const onGameAreaLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setGameArea({ width, height });
    }
  }, []);

  const startGame = () => {
    setGameStarted(true);
    setGameWon(false);
    setScore(0);
    setBugs([]);
    setNextId(0);
    setTimeout(() => {
      const newBugs: BugPosition[] = [];
      for (let i = 0; i < BUGS_TO_WIN; i++) {
        const { x, y } = getRandomPosition(gameArea.width, gameArea.height);
        newBugs.push({ id: i, x, y });
      }
      setNextId(BUGS_TO_WIN);
      setBugs(newBugs);
    }, 100);
  };

  const hitBug = (id: number) => {
    setBugs((prev) => prev.filter((b) => b.id !== id));
    const newScore = score + 1;
    setScore(newScore);
    if (newScore >= BUGS_TO_WIN) {
      setGameWon(true);
    } else {
      setTimeout(() => {
        const { x, y } = getRandomPosition(gameArea.width, gameArea.height);
        setBugs((prev) => [...prev, { id: nextId, x, y }]);
        setNextId((n) => n + 1);
      }, 200);
    }
  };

  const backToMission = () => {
    setGameStarted(false);
    setGameWon(false);
    setScore(0);
    setBugs([]);
  };

  if (gameStarted) {
    return (
      <View style={styles.container}>
        <Header title={t('children.challenge')} />

        <View style={styles.gameScreen}>
          <Text style={styles.gameInstruction}>Tap the sugar bugs to defeat them! 🪥</Text>
          <Text style={styles.scoreText}>
            {score} / {BUGS_TO_WIN} bugs defeated
          </Text>

          <View style={styles.gameArea} onLayout={onGameAreaLayout}>
            <View style={styles.toothBg}>
              <Text style={styles.toothEmoji}>🦷</Text>
              <Text style={styles.toothLabel}>Save this tooth!</Text>
            </View>
            {bugs.map((bug) => (
              <TouchableOpacity
                key={bug.id}
                style={[styles.bug, { left: bug.x - 24, top: bug.y - 24 }]}
                onPress={() => hitBug(bug.id)}
                activeOpacity={1}
              >
                <Text style={styles.bugEmoji}>{BUG_EMOJI}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {gameWon ? (
            <View style={styles.winContainer}>
              <Text style={styles.winEmoji}>🎉</Text>
              <Text style={styles.winTitle}>{t('children.wellDone')}</Text>
              <Text style={styles.winSubtitle}>{t('children.brushingComplete')}</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={backToMission}
                style={styles.playAgainBtn}
              >
                <LinearGradient
                  colors={['#06B6D4', '#10B981']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playAgainGradient}
                >
                  <Text style={styles.playAgainText}>{t('children.startChallenge')}</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity onPress={backToMission} style={styles.backToMissionBtn}>
                <Text style={styles.backToMissionText}>Back to mission</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header title={t('explore.dailyMission')} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#0095CF', '#04CF9E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.heroCard}
        >
          <Text style={styles.heroTitle}>{t('children.title')}</Text>
          <Text style={styles.heroDescription}>
            Defeat the sugar bugs with your super brush. Complete your mission to keep your smile
            shiny and strong!
          </Text>
          <View style={styles.heroImageWrap}>
            <Image
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBphK4LslwWNo-g-1cz8puVQD8VShOH1E4uJlIGFh-kFdUaSQlFGOWrJc5CZPO0IRMeEFSVB-_idpWFRY4xquPEzDA5A5X0bt4lrQtcBWCO14nSR5aHqwxA_Dv7WGIrRN9n5rxgxQMkI1zH6Bh4EKDfN8rYFI8s9zxiNJaZPJYu9o13vvMsh7yIgRFZsEWeAmTxSwHNErLrwtJ7HHuiZ2hPitpH3eqv4wNVHKRComTQI4-9qDR9sPvo_VRttQOUyqPO-ca7r8KjI4A',
              }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>
        </LinearGradient>

        <Text style={styles.sectionTitle}>{t('dailyCare.morningRoutine')}</Text>
        <View style={styles.stepsList}>
          {STEPS.map((step, index) => (
            <TouchableOpacity key={step.id} style={styles.stepCard} activeOpacity={0.8}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepIcon}>{step.icon}</Text>
              <Text style={styles.stepTitle}>{step.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity activeOpacity={0.8} style={styles.startMissionButton} onPress={startGame}>
          <LinearGradient
            colors={['#06B6D4', '#10B981']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.startMissionGradient}
          >
            <Text style={styles.startMissionText}>Start the game</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default DailyMission;
