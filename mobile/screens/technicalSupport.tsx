import Header from '@/components/Header';
import { normalizeError } from '@/services/apiClient';
import {
  ChatbotHistoryItem,
  sendSupportChatMessage,
  sendSupportVoiceMessage,
} from '@/services/chatbotService';
import { ThemeColors } from '@/theme/colors';
import { fontFamily } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const HOLD_DELAY_MS = 400;
const WAVEFORM_BAR_COUNT = 24;
const METER_POLL_MS = 50;
const WAVEFORM_FILL_INTERVAL_MS = 35;

const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: string;
  voiceUri?: string;
  durationSec?: number;
}

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    moreButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    messagesContainer: {
      flex: 1,
    },
    messagesContent: {
      padding: 16,
      paddingBottom: 24,
    },
    messageBubble: {
      maxWidth: '80%',
      padding: 14,
      borderRadius: 16,
      marginBottom: 12,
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
      marginBottom: 12,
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
      paddingVertical: 12,
      paddingBottom: 30,
      backgroundColor: c.surface,
      borderTopWidth: 1,
      borderTopColor: c.borderLight,
    },
    inputContainerRecording: {
      backgroundColor: c.surface,
      borderTopColor: c.border,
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
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recordingBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: c.surface,
      borderRadius: 28,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 12,
      borderWidth: 1,
      borderColor: c.border,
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

const TechnicalSupport = () => {
  const { t } = useTranslation();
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
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelRequestedRef = useRef(false);
  const releasedBeforeStartRef = useRef(false);
  const messageIdRef = useRef(2);
  const recordStartTimeRef = useRef<number | null>(null);
  const recordIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [meterLevels, setMeterLevels] = useState<number[]>(() => Array(WAVEFORM_BAR_COUNT).fill(0));
  const [waveformFillCount, setWaveformFillCount] = useState(0);
  const [chatHistory, setChatHistory] = useState<ChatbotHistoryItem[]>([]);
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 1,
      text: t('chatBot.greeting'),
      isUser: false,
      timestamp: nowTime(),
    },
    {
      id: 2,
      text: t('chatBot.disclaimer'),
      isUser: false,
      timestamp: nowTime(),
    },
  ]);
  const colors = useThemeColors();
  const styles = useThemedStyles(createStyles);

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
    pushAssistantMessage(apiError.message || t('technicalSupport.sendFailed'));
  };

  const sendTextToSupport = async (text: string) => {
    setIsTyping(true);
    try {
      const response = await sendSupportChatMessage(text, chatHistory);
      setChatHistory(response.history);
      pushAssistantMessage(response.reply);
    } catch (error) {
      pushAssistantError(error);
    } finally {
      setIsTyping(false);
    }
  };

  const sendVoiceToSupport = async (voiceUri: string, messageId: number) => {
    setIsTyping(true);
    try {
      const response = await sendSupportVoiceMessage(voiceUri, chatHistory);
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

  const ensureRecordingPermission = async (): Promise<boolean> => {
    const { status } = await AudioModule.requestRecordingPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Microphone access', 'Please allow microphone access to record voice messages.');
      return false;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    return true;
  };

  const startRecording = async () => {
    if (isRecording) return;
    const ok = await ensureRecordingPermission();
    if (!ok) return;
    if (cancelRequestedRef.current) return;
    try {
      await audioRecorder.prepareToRecordAsync();
      if (cancelRequestedRef.current) return;
      audioRecorder.record();
      setIsRecording(true);
      if (releasedBeforeStartRef.current) {
        releasedBeforeStartRef.current = false;
        stopRecording();
      }
    } catch (e: any) {
      Alert.alert('Recording error', e?.message ?? 'Could not start recording. Please try again.');
    }
  };

  const stopRecording = async (): Promise<string | null> => {
    if (!audioRecorder?.isRecording) return null;
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri ?? null;
      setIsRecording(false);
      return uri;
    } catch {
      setIsRecording(false);
      return null;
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
    if (isTyping) return;
    cancelRequestedRef.current = false;
    setIsHolding(true);
    startDurationCounter();
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      setIsHolding(false);
      startRecording();
    }, HOLD_DELAY_MS);
  };

  const onRecordPressOut = async () => {
    setIsHolding(false);
    const durationSec = recordStartTimeRef.current
      ? Math.floor((Date.now() - recordStartTimeRef.current) / 1000)
      : 0;
    stopDurationCounter();
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
      cancelRequestedRef.current = true;
      return;
    }
    if (audioRecorder?.isRecording) {
      const uri = await stopRecording();
      if (uri) sendVoiceMessage(uri, durationSec);
    } else {
      releasedBeforeStartRef.current = true;
    }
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
    void sendVoiceToSupport(voiceUri, messageId);
  };

  const sendMessage = () => {
    if (isTyping) return;
    const trimmed = inputText.trim();
    if (trimmed.length === 0) return;

    setMessages((prev) => [
      ...prev,
      {
        id: nextId(),
        text: trimmed,
        isUser: true,
        timestamp: nowTime(),
      },
    ]);
    setInputText('');
    void sendTextToSupport(trimmed);
  };

  const canSend = inputText.trim().length >= 1 && !isTyping;
  const showRecordingUI = isHolding || isRecording;

  const wasRecordingRef = useRef(false);
  const waveformFillIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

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
        title={t('technicalSupport.title')}
        rightComponent={
          <TouchableOpacity style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={[styles.messagesContent, { paddingBottom: 100 }]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.isUser ? styles.userBubble : styles.supportBubble,
            ]}
          >
            {message.voiceUri != null && (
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
            )}
            {message.voiceUri == null && (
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
        ))}
        {isTyping && (
          <View style={styles.typingBubble}>
            <View style={styles.typingDot} />
            <View style={[styles.typingDot, { opacity: 0.6 }]} />
            <View style={[styles.typingDot, { opacity: 0.3 }]} />
          </View>
        )}
      </ScrollView>

      <View
        style={[
          styles.inputContainer,
          { bottom: keyboardBottom },
          showRecordingUI && styles.inputContainerRecording,
        ]}
      >
        {showRecordingUI ? (
          <Pressable style={styles.recordingBar} onPressOut={onRecordPressOut}>
            <View style={styles.recordingRedCircle} />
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
          </Pressable>
        ) : (
          <View style={styles.chatBar}>
            <Pressable
              style={styles.iconButton}
              onPressIn={onRecordPressIn}
              onPressOut={onRecordPressOut}
              disabled={isTyping}
            >
              <Ionicons name="mic" size={24} color={colors.textPrimary} />
            </Pressable>
            <TextInput
              style={styles.chatInput}
              placeholder={t('technicalSupport.messagePlaceholder')}
              placeholderTextColor={colors.textTertiary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendMessage} disabled={!canSend}>
              <Ionicons name="send" size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

export default TechnicalSupport;
