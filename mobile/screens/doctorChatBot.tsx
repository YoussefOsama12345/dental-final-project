import Header from '@/components/Header';
import { AssistantAction, buildWelcomeMessage, QUICK_SYMPTOMS } from '@/constants/dentalAssistant';
import { normalizeError } from '@/services/apiClient';
import {
  ChatbotHistoryItem,
  sendDentalChatMessage,
  sendDentalVoiceMessage,
} from '@/services/chatbotService';
import { useAuthStore } from '@/store/authStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const WAVEFORM_BAR_COUNT = 24;
const METER_POLL_MS = 50;
const WAVEFORM_FILL_INTERVAL_MS = 70;

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: string;
  voiceUri?: string;
  durationSec?: number;
  actions?: AssistantAction[];
  urgency?: 'low' | 'medium' | 'high';
}

const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    headerChatbotIcon: {
      width: 46,
      height: 46,
    },
    headerTitle: {
      fontFamily: fontFamily.semiBold,
      fontSize: 18,
      color: c.textPrimary,
    },
    onlineStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },
    onlineDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#22C55E',
      marginRight: 6,
    },
    onlineText: {
      fontFamily: fontFamily.regular,
      fontSize: 12,
      color: '#22C55E',
    },
    messagesContainer: {
      flex: 1,
    },
    messagesContent: {
      padding: 16,
    },
    messageBubble: {
      maxWidth: '82%',
      padding: 14,
      borderRadius: 16,
      marginBottom: 6,
    },
    userBubble: {
      alignSelf: 'flex-end',
      backgroundColor: '#0EA5E9',
      borderBottomRightRadius: 4,
    },
    supportBubble: {
      alignSelf: 'flex-start',
      backgroundColor: c.surface,
      borderBottomLeftRadius: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 3,
      elevation: 1,
    },
    urgencyBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: '#FEF2F2',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      marginBottom: 10,
    },
    urgencyText: {
      fontFamily: fontFamily.semiBold,
      fontSize: 12,
      color: '#DC2626',
    },
    messageText: {
      fontSize: 15,
      lineHeight: 22,
    },
    userMessageText: {
      fontFamily: fontFamily.regular,
      color: '#FFFFFF',
    },
    supportMessageText: {
      fontFamily: fontFamily.regular,
      color: c.textPrimary,
    },
    timestamp: {
      fontSize: 11,
      marginTop: 6,
    },
    userTimestamp: {
      fontFamily: fontFamily.regular,
      color: 'rgba(255, 255, 255, 0.7)',
      textAlign: 'right',
    },
    supportTimestamp: {
      fontFamily: fontFamily.regular,
      color: c.textTertiary,
    },
    actionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14,
      marginLeft: 4,
    },
    actionChipWrap: {
      borderRadius: spacing.pillRadius,
      overflow: 'hidden',
    },
    actionChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    actionChipText: {
      fontFamily: fontFamily.semiBold,
      fontSize: 12,
      color: '#FFFFFF',
    },
    typingBubble: {
      flexDirection: 'row',
      alignSelf: 'flex-start',
      alignItems: 'center',
      gap: 5,
      backgroundColor: c.surface,
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderRadius: 16,
      borderBottomLeftRadius: 4,
    },
    typingDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#94A3B8',
    },
    inputContainer: {
      position: 'absolute',
      left: 0,
      right: 0,
      paddingHorizontal: 16,
      paddingVertical: 10,
      paddingBottom: 28,
      backgroundColor: c.surface,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    inputContainerRecording: {
      backgroundColor: c.surface,
      borderTopColor: c.border,
    },
    chipsRow: {
      gap: 8,
      paddingBottom: 10,
    },
    symptomChip: {
      backgroundColor: c.backgroundSecondary,
      borderRadius: spacing.pillRadius,
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderWidth: 1,
      borderColor: c.borderCard,
    },
    symptomChipText: {
      fontFamily: fontFamily.medium,
      fontSize: 13,
      color: c.textPrimary,
    },
    chatBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.backgroundSecondary,
      borderRadius: 28,
      paddingHorizontal: 8,
      paddingVertical: 6,
    },
    chatInput: {
      flex: 1,
      fontFamily: fontFamily.regular,
      fontSize: 15,
      color: c.textPrimary,
      paddingHorizontal: 12,
      paddingVertical: 10,
      maxHeight: 100,
    },
    iconButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendButtonActive: {
      backgroundColor: '#0EA5E9',
    },
    recordingBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: 28,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 8,
      borderWidth: 1,
      borderColor: c.border,
    },
    recordingBarContent: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    recordingDiscardButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recordingRedCircleButton: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recordingRedCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: '#DC2626',
    },
    recordingTimer: {
      fontFamily: fontFamily.regular,
      fontSize: 16,
      color: c.textPrimary,
      minWidth: 36,
    },
    waveformContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 3,
      height: 24,
      marginRight: 10,
    },
    waveformBar: {
      width: 4,
      minHeight: 4,
      borderRadius: 2,
      backgroundColor: c.textPrimary,
    },
    waveformPlaceholder: {
      flex: 1,
      height: 24,
    },
    voiceMessageRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
  });

const DoctorChatBot = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const scrollViewRef = useRef<ScrollView>(null);
  const [inputText, setInputText] = useState('');
  const [isHolding, setIsHolding] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [recordDurationSec, setRecordDurationSec] = useState(0);
  const recordingOptions = useRef({
    ...RecordingPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  }).current;
  const audioRecorder = useAudioRecorder(recordingOptions);
  const recorderState = useAudioRecorderState(audioRecorder, METER_POLL_MS);
  const recordingDidStartRef = useRef(false);
  const recordStartTimeRef = useRef<number | null>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messageIdRef = useRef(1);
  const [meterLevels, setMeterLevels] = useState<number[]>(() => Array(WAVEFORM_BAR_COUNT).fill(0));
  const [waveformFillCount, setWaveformFillCount] = useState(0);
  const [chatHistory, setChatHistory] = useState<ChatbotHistoryItem[]>([]);
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 1,
      text: buildWelcomeMessage(user?.first_name),
      isUser: false,
      timestamp: nowTime(),
    },
  ]);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  const nextId = () => {
    messageIdRef.current += 1;
    return messageIdRef.current;
  };

  const pushAssistantMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        text,
        isUser: false,
        timestamp: nowTime(),
      },
    ]);
  };

  const pushAssistantError = (error: unknown) => {
    const apiError = normalizeError(error);
    pushAssistantMessage(apiError.message || t('chatBot.errorMessage'));
  };

  const sendTextToAssistant = async (text: string) => {
    setIsTyping(true);
    try {
      const response = await sendDentalChatMessage(text, chatHistory);
      setChatHistory(response.history);
      pushAssistantMessage(response.reply);
    } catch (error) {
      pushAssistantError(error);
    } finally {
      setIsTyping(false);
    }
  };

  const sendVoiceToAssistant = async (voiceUri: string, messageId: number) => {
    setIsTyping(true);
    try {
      const response = await sendDentalVoiceMessage(voiceUri, chatHistory);
      setChatHistory(response.history);
      setMessages((prev) =>
        prev.map((message) =>
          message.id === messageId ? { ...message, text: response.transcript } : message
        )
      );
      pushAssistantMessage(response.reply);
    } catch (error) {
      pushAssistantError(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAction = (action: AssistantAction) => {
    if (action.type === 'scan') {
      navigation.navigate('MainTabs', { screen: 'modelAi' });
    } else if (action.type === 'book') {
      navigation.navigate('MainTabs', { screen: 'explore' });
    } else {
      navigation.navigate('HealthySmileGuide');
    }
  };

  const ensureRecordingPermission = async (): Promise<boolean> => {
    const { status } = await AudioModule.requestRecordingPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('chatBot.voiceInput'), t('chatBot.disclaimer'));
      return false;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    return true;
  };

  const startRecording = async () => {
    if (isRecording) return;
    const ok = await ensureRecordingPermission();
    if (!ok) return;
    try {
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      recordingDidStartRef.current = true;
      setIsRecording(true);
    } catch (e: any) {
      setIsHolding(false);
      stopDurationCounter();
      Alert.alert('Recording error', e?.message ?? 'Could not start recording. Please try again.');
    }
  };

  const stopRecording = async (): Promise<string | null> => {
    try {
      if (audioRecorder?.isRecording) {
        await audioRecorder.stop();
      }
      const uri = audioRecorder?.uri ?? null;
      setIsRecording(false);
      return uri;
    } catch {
      setIsRecording(false);
      return audioRecorder?.uri ?? null;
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

  const onMicPress = () => {
    if (isHolding || isRecording) return;
    setIsHolding(true);
    startDurationCounter();
    startRecording();
  };

  const waveformFillIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const finishAndSendRecording = async () => {
    if (waveformFillIntervalRef.current) {
      clearInterval(waveformFillIntervalRef.current);
      waveformFillIntervalRef.current = null;
    }
    const durationSec = recordStartTimeRef.current
      ? Math.floor((Date.now() - recordStartTimeRef.current) / 1000)
      : 0;
    stopDurationCounter();
    setIsHolding(false);
    if (recordingDidStartRef.current) {
      try {
        const uri = await stopRecording();
        if (uri) sendVoiceMessage(uri, durationSec);
      } catch (e: any) {
        Alert.alert(
          'Recording error',
          e?.message ?? 'Could not save the voice message. Please try again.'
        );
      }
    }
  };

  const discardRecording = async () => {
    stopDurationCounter();
    if (waveformFillIntervalRef.current) {
      clearInterval(waveformFillIntervalRef.current);
      waveformFillIntervalRef.current = null;
    }
    if (recordingDidStartRef.current) {
      await stopRecording();
    }
    setIsHolding(false);
    setIsRecording(false);
    setMeterLevels(Array(WAVEFORM_BAR_COUNT).fill(0));
    setWaveformFillCount(0);
  };

  const sendVoiceMessage = (voiceUri: string, durationSec: number) => {
    if (isTyping) return;
    const m = Math.floor(durationSec / 60);
    const s = durationSec % 60;
    const timeStr = `${m}:${s.toString().padStart(2, '0')}`;
    const messageId = nextId();
    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        text: `Voice message (${timeStr})`,
        isUser: true,
        timestamp: nowTime(),
        voiceUri,
        durationSec,
      },
    ]);
    void sendVoiceToAssistant(voiceUri, messageId);
  };

  const sendMessage = (presetText?: string) => {
    if (isTyping) return;
    const trimmed = (presetText ?? inputText).trim();
    if (trimmed.length === 0) return;

    setMessages((prev) => [
      ...prev,
      { id: nextId(), text: trimmed, isUser: true, timestamp: nowTime() },
    ]);
    setInputText('');
    void sendTextToAssistant(trimmed);
  };

  const canSend = inputText.trim().length >= 1 && !isTyping;
  const showRecordingUI = isHolding || isRecording;

  const wasRecordingRef = useRef(false);

  useEffect(() => {
    if (isRecording && !wasRecordingRef.current) {
      wasRecordingRef.current = true;
      setMeterLevels(Array(WAVEFORM_BAR_COUNT).fill(0));
      setWaveformFillCount(0);
      const step = WAVEFORM_FILL_INTERVAL_MS;
      waveformFillIntervalRef.current = setInterval(() => {
        setWaveformFillCount((c) => {
          if (c >= WAVEFORM_BAR_COUNT) {
            if (waveformFillIntervalRef.current) {
              clearInterval(waveformFillIntervalRef.current);
              waveformFillIntervalRef.current = null;
            }
            return WAVEFORM_BAR_COUNT;
          }
          return c + 1;
        });
      }, step);
    }
    if (!isRecording) {
      wasRecordingRef.current = false;
      if (waveformFillIntervalRef.current) {
        clearInterval(waveformFillIntervalRef.current);
        waveformFillIntervalRef.current = null;
      }
    }
  }, [isRecording]);

  useEffect(() => {
    if (!isRecording) return;
    const raw = recorderState.metering;
    const value =
      typeof raw === 'number'
        ? raw <= 1 && raw >= 0
          ? raw
          : Math.max(0, Math.min(1, (raw + 60) / 60))
        : 0;
    setMeterLevels((prev) => [...prev.slice(1), value]);
  }, [isRecording, recorderState.metering]);

  const [keyboardBottom, setKeyboardBottom] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardBottom(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardBottom(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Header
        title={
          <View style={styles.headerTitleRow}>
            <Image
              source={require('@/assets/images/chatbot.png')}
              style={styles.headerChatbotIcon}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.headerTitle}>{t('chatBot.title')}</Text>
              <View style={styles.onlineStatus}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>{t('common.availableNow')}</Text>
              </View>
            </View>
          </View>
        }
      />

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={[styles.messagesContent, { paddingBottom: 170 }]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message) => (
          <Animated.View key={message.id} entering={FadeInUp.duration(280)}>
            <View
              style={[
                styles.messageBubble,
                message.isUser ? styles.userBubble : styles.supportBubble,
              ]}
            >
              {message.urgency === 'high' && (
                <View style={styles.urgencyBanner}>
                  <Feather name="alert-triangle" size={14} color="#DC2626" />
                  <Text style={styles.urgencyText}>Needs prompt attention</Text>
                </View>
              )}
              {message.voiceUri != null ? (
                <View style={styles.voiceMessageRow}>
                  <Ionicons
                    name="mic"
                    size={18}
                    color={message.isUser ? '#FFFFFF' : colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.messageText,
                      message.isUser ? styles.userMessageText : styles.supportMessageText,
                    ]}
                  >
                    {message.text}
                  </Text>
                </View>
              ) : (
                <Text
                  style={[
                    styles.messageText,
                    message.isUser ? styles.userMessageText : styles.supportMessageText,
                  ]}
                >
                  {message.text}
                </Text>
              )}
              <Text
                style={[
                  styles.timestamp,
                  message.isUser ? styles.userTimestamp : styles.supportTimestamp,
                ]}
              >
                {message.timestamp}
              </Text>
            </View>
            {!message.isUser && message.actions && message.actions.length > 0 && (
              <View style={styles.actionsRow}>
                {message.actions.map((action) => (
                  <TouchableOpacity
                    key={action.label}
                    activeOpacity={0.85}
                    style={styles.actionChipWrap}
                    onPress={() => handleAction(action)}
                  >
                    <LinearGradient
                      colors={['#0EA5E9', '#10B981']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.actionChip}
                    >
                      <Feather
                        name={
                          action.type === 'scan'
                            ? 'camera'
                            : action.type === 'book'
                              ? 'calendar'
                              : 'book-open'
                        }
                        size={14}
                        color="#fff"
                      />
                      <Text style={styles.actionChipText}>{action.label}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Animated.View>
        ))}

        {isTyping && (
          <Animated.View entering={FadeInDown.duration(250)} style={styles.typingBubble}>
            <View style={styles.typingDot} />
            <View style={[styles.typingDot, { opacity: 0.6 }]} />
            <View style={[styles.typingDot, { opacity: 0.3 }]} />
          </Animated.View>
        )}
      </ScrollView>

      <View
        style={[
          styles.inputContainer,
          { bottom: keyboardBottom },
          showRecordingUI && styles.inputContainerRecording,
        ]}
      >
        {!showRecordingUI && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
            keyboardShouldPersistTaps="handled"
          >
            {QUICK_SYMPTOMS.map((symptom) => (
              <TouchableOpacity
                key={symptom}
                style={styles.symptomChip}
                activeOpacity={0.8}
                disabled={isTyping}
                onPress={() => sendMessage(symptom)}
              >
                <Text style={styles.symptomChipText}>{symptom}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {showRecordingUI ? (
          <View style={styles.recordingBar}>
            <View style={styles.recordingBarContent}>
              <TouchableOpacity
                style={styles.recordingRedCircleButton}
                onPress={finishAndSendRecording}
                activeOpacity={0.8}
              >
                <View style={styles.recordingRedCircle} />
              </TouchableOpacity>
              <Text style={styles.recordingTimer}>
                {Math.floor(recordDurationSec / 60)}:
                {(recordDurationSec % 60).toString().padStart(2, '0')}
              </Text>
              {isRecording ? (
                <View style={styles.waveformContainer}>
                  {meterLevels.map((level, i) => {
                    const isVisible = i >= WAVEFORM_BAR_COUNT - waveformFillCount;
                    return (
                      <View
                        key={i}
                        style={[
                          styles.waveformBar,
                          {
                            height: isVisible ? 4 + level * 20 : 4,
                            opacity: isVisible ? 1 : 0,
                          },
                        ]}
                      />
                    );
                  })}
                </View>
              ) : (
                <View style={styles.waveformPlaceholder} />
              )}
            </View>
            <TouchableOpacity
              style={styles.recordingDiscardButton}
              onPress={discardRecording}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.chatBar}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onMicPress}
              activeOpacity={0.7}
              disabled={isTyping}
            >
              <Ionicons name="mic" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <TextInput
              style={styles.chatInput}
              placeholder={t('chatBot.placeholder')}
              placeholderTextColor={colors.textTertiary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              style={[styles.sendButton, canSend && styles.sendButtonActive]}
              onPress={() => sendMessage()}
              disabled={!canSend}
            >
              <Ionicons name="send" size={20} color={canSend ? '#FFFFFF' : colors.textTertiary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default DoctorChatBot;
