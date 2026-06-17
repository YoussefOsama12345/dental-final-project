import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  ImageSourcePropType,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const PLACEHOLDER_IMG: ImageSourcePropType = require('../assets/images/girldoctor.png');

type SessionMethod = 'Messaging' | 'Voice Call' | 'Video Call';

const METHOD_CONFIG: Record<
  SessionMethod,
  { icon: keyof typeof Feather.glyphMap; label: string; hint: string }
> = {
  Messaging: {
    icon: 'message-circle',
    label: 'Messaging Session',
    hint: 'Send your questions and photos in the chat below',
  },
  'Voice Call': {
    icon: 'phone-call',
    label: 'Voice Session',
    hint: 'Keep this screen open, the call connects automatically',
  },
  'Video Call': {
    icon: 'video',
    label: 'Video Session',
    hint: 'Make sure your camera and microphone are enabled',
  },
};

const pad = (n: number) => String(n).padStart(2, '0');

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: c.backgroundSecondary },
    headerGradient: {
      paddingTop: 52,
      paddingBottom: spacing.xxxl,
      borderBottomLeftRadius: 32,
      borderBottomRightRadius: 32,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.lg,
    },
    headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    liveBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: spacing.pillRadius,
    },
    liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF5252' },
    liveText: { fontFamily: fontFamily.bold, fontSize: 12, color: '#fff', letterSpacing: 1 },
    avatarSection: { alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
    avatarRing: {
      position: 'absolute',
      width: 132,
      height: 132,
      borderRadius: 66,
      backgroundColor: 'rgba(255,255,255,0.25)',
    },
    avatar: {
      width: 112,
      height: 112,
      borderRadius: 56,
      borderWidth: 4,
      borderColor: 'rgba(255,255,255,0.85)',
    },
    headerInfo: { alignItems: 'center' },
    counterpartName: { ...typography.h3, color: '#fff', marginBottom: 2 },
    counterpartRole: { ...typography.bodySmall, color: 'rgba(255,255,255,0.85)', marginBottom: 10 },
    sessionTypePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: spacing.pillRadius,
    },
    sessionTypeText: { ...typography.caption, fontFamily: fontFamily.semiBold, color: '#fff' },
    body: { padding: spacing.screenPadding, paddingBottom: 130 },
    timerCard: {
      flexDirection: 'row',
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      paddingVertical: spacing.xl,
      alignItems: 'center',
      justifyContent: 'space-evenly',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      marginBottom: spacing.lg,
    },
    timerItem: { alignItems: 'center' },
    timerValue: {
      fontFamily: fontFamily.bold,
      fontSize: 28,
      lineHeight: 34,
      color: c.textPrimary,
    },
    timerLabel: { ...typography.caption, color: c.textSecondary, marginTop: 2 },
    timerDivider: { width: 1, height: 40, backgroundColor: c.borderLight },
    hintCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: '#E8F7FE',
      borderRadius: spacing.cardRadius,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    hintText: { ...typography.bodySmall, color: '#0C4A6E', flex: 1, lineHeight: 20 },
    notesCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    notesTitle: { ...typography.label, color: c.textPrimary, marginBottom: spacing.sm },
    notesBody: { ...typography.body, color: c.textSecondary, lineHeight: 22 },
    actionsRow: { marginTop: spacing.sm },
    primaryAction: { borderRadius: spacing.buttonRadius, overflow: 'hidden' },
    primaryActionGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingVertical: spacing.lg,
    },
    primaryActionText: { ...typography.button, color: '#fff' },
    callControls: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xl },
    controlButton: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: c.surface,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 5,
    },
    endButton: {
      position: 'absolute',
      bottom: spacing.ctaBottom,
      left: '5%',
      right: '5%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      backgroundColor: '#EF4444',
      borderRadius: spacing.buttonRadius,
      paddingVertical: spacing.lg,
    },
    endButtonText: { ...typography.button, color: '#fff' },
  });

const OnlineReservation = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const counterpartName: string = route.params?.counterpartName ?? 'Participant';
  const counterpartRole: string = route.params?.counterpartRole ?? t('common.dentalSpecialist');
  const counterpartImage: ImageSourcePropType = route.params?.counterpartImage ?? PLACEHOLDER_IMG;
  const method: SessionMethod = route.params?.method ?? 'Messaging';
  const endAtMs: number | null = route.params?.endAtMs ?? null;
  const notes: string | null = route.params?.notes ?? null;

  const config = METHOD_CONFIG[method] ?? METHOD_CONFIG.Messaging;

  const [now, setNow] = useState(Date.now());
  const startedAt = useMemo(() => Date.now(), []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const elapsedSec = Math.max(0, Math.floor((now - startedAt) / 1000));
  const remainingSec = endAtMs ? Math.max(0, Math.floor((endAtMs - now) / 1000)) : null;

  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const handleEnd = () => {
    Alert.alert('End Session', 'Are you sure you want to leave this session?', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0095CF', '#04CF9E']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.headerButton} onPress={handleEnd}>
            <Feather name="chevron-left" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
          <View style={styles.headerButton} />
        </View>

        <Animated.View entering={FadeInDown.duration(500)} style={styles.avatarSection}>
          <Animated.View style={[styles.avatarRing, pulseStyle]} />
          <Image source={counterpartImage} style={styles.avatar} resizeMode="cover" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(450)} style={styles.headerInfo}>
          <Text style={styles.counterpartName}>{counterpartName}</Text>
          <Text style={styles.counterpartRole}>{counterpartRole}</Text>
          <View style={styles.sessionTypePill}>
            <Feather name={config.icon} size={14} color="#fff" />
            <Text style={styles.sessionTypeText}>{config.label}</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInUp.delay(200).duration(450)} style={styles.timerCard}>
          <View style={styles.timerItem}>
            <Text style={styles.timerValue}>
              {pad(Math.floor(elapsedSec / 60))}:{pad(elapsedSec % 60)}
            </Text>
            <Text style={styles.timerLabel}>Elapsed</Text>
          </View>
          {remainingSec !== null && (
            <>
              <View style={styles.timerDivider} />
              <View style={styles.timerItem}>
                <Text style={[styles.timerValue, remainingSec < 300 && { color: '#EF4444' }]}>
                  {pad(Math.floor(remainingSec / 60))}:{pad(remainingSec % 60)}
                </Text>
                <Text style={styles.timerLabel}>Remaining</Text>
              </View>
            </>
          )}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(280).duration(450)} style={styles.hintCard}>
          <Feather name="info" size={18} color={colors.brand} />
          <Text style={styles.hintText}>{config.hint}</Text>
        </Animated.View>

        {notes ? (
          <Animated.View entering={FadeInUp.delay(360).duration(450)} style={styles.notesCard}>
            <Text style={styles.notesTitle}>Session Notes</Text>
            <Text style={styles.notesBody}>{notes}</Text>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInUp.delay(420).duration(450)} style={styles.actionsRow}>
          {method === 'Messaging' ? (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.primaryAction}
              onPress={() => navigation.navigate('TechnicalSupport')}
            >
              <LinearGradient
                colors={['#0EA5E9', '#10B981']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryActionGradient}
              >
                <Feather name="message-circle" size={20} color="#fff" />
                <Text style={styles.primaryActionText}>Open Chat</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={styles.callControls}>
              <TouchableOpacity style={styles.controlButton} activeOpacity={0.8}>
                <Feather name="mic-off" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
              {method === 'Video Call' && (
                <TouchableOpacity style={styles.controlButton} activeOpacity={0.8}>
                  <Feather name="camera-off" size={22} color={colors.textPrimary} />
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.controlButton} activeOpacity={0.8}>
                <Feather name="volume-2" size={22} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </ScrollView>

      <TouchableOpacity activeOpacity={0.85} style={styles.endButton} onPress={handleEnd}>
        <Feather name="phone-off" size={20} color="#fff" />
        <Text style={styles.endButtonText}>End Session</Text>
      </TouchableOpacity>
    </View>
  );
};

export default OnlineReservation;
