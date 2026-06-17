import Button from '@/components/Button';
import HomeHeader from '@/components/HomeHeader';
import { useAuthStore } from '@/store/authStore';
import { useAiScanStore, getSeverityScreen } from '@/store/aiScanStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const GradientText = ({ style, children }: { style: any; children: React.ReactNode }) => {
  return (
    <MaskedView maskElement={<Text style={style}>{children}</Text>}>
      <LinearGradient colors={['#0095CF', '#04CF9E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </LinearGradient>
    </MaskedView>
  );
};

const HOLD_DELAY_MS = 400;

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      paddingHorizontal: spacing.screenPadding,
      paddingBottom: spacing.bottomBarHeight,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      alignItems: 'center',
      paddingBottom: spacing.xxl,
    },
    modelImage: {
      width: 300,
      height: 300,
    },
    uploadBox: {
      width: '95%',
      height: 180,
      borderWidth: 1,
      borderColor: c.textSecondary,
      borderStyle: 'dashed',
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: c.background,
      marginBottom: 30,
      overflow: 'hidden',
    },
    selectedImage: {
      width: '100%',
      height: '100%',
      borderRadius: 24,
    },
    textContainer: {
      flexDirection: 'row',
      marginTop: spacing.lg,
      alignItems: 'center',
    },
    textAction: {
      ...typography.bodyLarge,
    },
    textOr: {
      ...typography.bodyLarge,
      color: c.textPrimary,
    },
    selectAndRecordRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      width: '90%',
      marginTop: spacing.lg,
    },
    selectButtonInRow: {
      flex: 1,
      width: undefined,
    },
    recordButtonColumn: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    recordDurationWrap: {
      position: 'absolute',
      bottom: 56 + 6,
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    recordDurationText: {
      ...typography.body,
      color: c.textPrimary,
    },
    recordDurationTextHidden: {
      opacity: 0,
    },
    recordCircleWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      overflow: 'hidden',
    },
    recordCircleGradient: {
      width: '100%',
      height: '100%',
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recordCircleActive: {
      opacity: 0.95,
      transform: [{ scale: 1.05 }],
    },
    loadingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
    },
    loadingBox: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      paddingVertical: spacing.xxxl,
      paddingHorizontal: spacing.xxxl + spacing.lg,
      alignItems: 'center',
      gap: spacing.lg,
    },
    loadingText: {
      ...typography.body,
      color: c.textPrimary,
    },
    assistantLink: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      marginTop: spacing.xxl,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      backgroundColor: '#F0F9FF',
      borderRadius: spacing.inputRadius,
      borderWidth: 1,
      borderColor: '#E0F2FE',
    },
    assistantLinkText: {
      ...typography.bodySmall,
      fontFamily: fontFamily.medium,
      color: '#0095CF',
      flexShrink: 1,
    },
  });

const ModelAi = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { setSelectedImage: storeSetSelectedImage, analyzeImage, isAnalyzing } = useAiScanStore();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelRequestedRef = useRef(false);
  const releasedBeforeStartRef = useRef(false);
  const [recordDurationSec, setRecordDurationSec] = useState(0);
  const recordStartTimeRef = useRef<number | null>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const displayName = user
    ? `${user.first_name} ${user.last_name}`.trim() || user.email
    : t('home.greeting');

  const avatarUri = user?.profile_picture_url ?? user?.profile_picture ?? null;
  const avatarSource: ImageSourcePropType | undefined = avatarUri ? { uri: avatarUri } : undefined;

  const ensureRecordingPermission = async (): Promise<boolean> => {
    const { status } = await AudioModule.requestRecordingPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Microphone access', 'Please allow microphone access to record voice.');
      return false;
    }
    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });
    return true;
  };

  const startRecording = async () => {
    if (isRecording) return;
    const ok = await ensureRecordingPermission();
    if (!ok) return;
    if (cancelRequestedRef.current) return;
    try {
      await audioRecorder.prepareToRecordAsync();
      if (cancelRequestedRef.current) {
        return;
      }
      audioRecorder.record();
      setIsRecording(true);
      if (releasedBeforeStartRef.current) {
        releasedBeforeStartRef.current = false;
        stopRecording();
      }
    } catch (e: any) {
      const message =
        (e?.message ?? e?.code)
          ? `Could not start recording. ${e.message || e.code}`
          : 'Could not start recording. Please check microphone permission and try again.';
      Alert.alert('Recording error', message);
    }
  };

  const stopRecording = async () => {
    if (!audioRecorder || !audioRecorder.isRecording) return;
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      setIsRecording(false);
      if (uri) {
        Alert.alert('Recording saved', 'Voice recorded successfully.', [
          { text: 'OK', onPress: () => (navigation as any).navigate('DoctorChatBot') },
        ]);
      }
    } catch (e) {
      setIsRecording(false);
    }
  };

  const startDurationCounter = () => {
    recordStartTimeRef.current = Date.now();
    setRecordDurationSec(0);
    recordIntervalRef.current = setInterval(() => {
      if (recordStartTimeRef.current === null) return;
      setRecordDurationSec(Math.floor((Date.now() - recordStartTimeRef.current) / 1000));
    }, 100);
  };

  const stopDurationCounter = () => {
    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    recordStartTimeRef.current = null;
    setRecordDurationSec(0);
  };

  const onRecordPressIn = () => {
    cancelRequestedRef.current = false;
    setIsHolding(true);
    startDurationCounter();
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      setIsHolding(false);
      startRecording();
    }, HOLD_DELAY_MS);
  };

  const onRecordPressOut = () => {
    setIsHolding(false);
    stopDurationCounter();
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
      cancelRequestedRef.current = true;
      return;
    }
    if (audioRecorder && audioRecorder.isRecording) {
      stopRecording();
    } else {
      releasedBeforeStartRef.current = true;
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please allow access to your photo library to select an image.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setSelectedImage(uri);
      storeSetSelectedImage(uri);
    }
  };

  return (
    <View style={styles.container}>
      <HomeHeader userName={displayName} avatarImage={avatarSource} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Image
          source={require('@/assets/images/model-img.png')}
          style={styles.modelImage}
          resizeMode="contain"
        />
        <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
          {selectedImage ? (
            <Image
              source={{ uri: selectedImage }}
              style={styles.selectedImage}
              resizeMode="cover"
            />
          ) : (
            <>
              <Image
                source={require('@/assets/images/camera.png')}
                style={{ width: 60, height: 60 }}
                resizeMode="contain"
              />
              <View style={styles.textContainer}>
                <GradientText style={styles.textAction}>Scan</GradientText>
                <Text style={styles.textOr}> or Capture Photo</Text>
              </View>
            </>
          )}
        </TouchableOpacity>
        <View style={styles.selectAndRecordRow}>
          <Button
            text="Scan"
            style={styles.selectButtonInRow}
            loading={isAnalyzing}
            disabled={isAnalyzing}
            onPress={async () => {
              if (!selectedImage) {
                Alert.alert('No Image Selected', 'Please select or capture a photo first.');
                return;
              }
              try {
                const result = await analyzeImage(selectedImage);
                const screen = getSeverityScreen(result.ai_result.severity);
                (navigation as any).navigate(screen);
              } catch (e: any) {
                Alert.alert(
                  'Analysis Failed',
                  e.message || 'Could not analyze the image. Please try again.'
                );
              }
            }}
          />
          <View style={styles.recordButtonColumn}>
            <View style={styles.recordDurationWrap} pointerEvents="none">
              <Text
                style={[
                  styles.recordDurationText,
                  !(isHolding || isRecording) && styles.recordDurationTextHidden,
                ]}
              >
                {Math.floor(recordDurationSec / 60)}:
                {(recordDurationSec % 60).toString().padStart(2, '0')}
              </Text>
            </View>
            <Pressable
              style={[
                styles.recordCircleWrap,
                (isHolding || isRecording) && styles.recordCircleActive,
              ]}
              onPressIn={onRecordPressIn}
              onPressOut={onRecordPressOut}
            >
              <LinearGradient
                colors={isHolding || isRecording ? ['#EAB308', '#F97316'] : ['#0EA5E9', '#10B981']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.recordCircleGradient}
              >
                <Feather name="mic" size={24} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        <TouchableOpacity
          style={styles.assistantLink}
          activeOpacity={0.8}
          onPress={() => (navigation as any).navigate('DoctorChatBot')}
        >
          <Feather name="message-circle" size={18} color="#0095CF" />
          <Text style={styles.assistantLinkText}>
            Prefer to describe your symptoms? Chat with the AI assistant
          </Text>
          <Feather name="chevron-right" size={16} color="#0095CF" />
        </TouchableOpacity>
      </ScrollView>

      {isAnalyzing && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#0095CF" />
            <Text style={styles.loadingText}>Analyzing your scan...</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default ModelAi;
