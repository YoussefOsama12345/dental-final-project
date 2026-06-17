import axios, { AxiosInstance } from 'axios';
import { CHATBOT_API_BASE_URL, CHATBOT_ENDPOINTS } from '@/constants/api';

export type ChatbotRole = 'user' | 'model';

export interface ChatbotHistoryItem {
  role: ChatbotRole;
  content: string;
}

export interface ChatbotResponse {
  reply: string;
  history: ChatbotHistoryItem[];
}

export interface VoiceChatbotResponse extends ChatbotResponse {
  transcript: string;
}

const chatbotClient: AxiosInstance = axios.create({
  baseURL: CHATBOT_API_BASE_URL,
  timeout: 90000,
  headers: {
    Accept: 'application/json',
  },
});

const AUDIO_MIME_TYPES: Record<string, string> = {
  aac: 'audio/aac',
  caf: 'audio/x-caf',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  mp4: 'audio/mp4',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'audio/webm',
};

const getAudioExtension = (uri: string): string => {
  const cleanUri = uri.split('?')[0];
  const extension = cleanUri.split('.').pop()?.toLowerCase();
  return extension && AUDIO_MIME_TYPES[extension] ? extension : 'm4a';
};

const createAudioFormData = (uri: string, history: ChatbotHistoryItem[]): FormData => {
  const extension = getAudioExtension(uri);
  const formData = new FormData();

  formData.append('file', {
    uri,
    name: `voice-message.${extension}`,
    type: AUDIO_MIME_TYPES[extension],
  } as any);
  formData.append('history', JSON.stringify(history));

  return formData;
};

export const sendDentalChatMessage = async (
  message: string,
  history: ChatbotHistoryItem[]
): Promise<ChatbotResponse> => {
  const response = await chatbotClient.post<ChatbotResponse>(CHATBOT_ENDPOINTS.CHAT, {
    message,
    history,
  });
  return response.data;
};

export const sendSupportChatMessage = async (
  message: string,
  history: ChatbotHistoryItem[]
): Promise<ChatbotResponse> => {
  const response = await chatbotClient.post<ChatbotResponse>(CHATBOT_ENDPOINTS.SUPPORT, {
    message,
    history,
  });
  return response.data;
};

export const sendDentalVoiceMessage = async (
  uri: string,
  history: ChatbotHistoryItem[]
): Promise<VoiceChatbotResponse> => {
  const response = await chatbotClient.post<VoiceChatbotResponse>(
    CHATBOT_ENDPOINTS.CHAT_AUDIO,
    createAudioFormData(uri, history),
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return response.data;
};

export const sendSupportVoiceMessage = async (
  uri: string,
  history: ChatbotHistoryItem[]
): Promise<VoiceChatbotResponse> => {
  const response = await chatbotClient.post<VoiceChatbotResponse>(
    CHATBOT_ENDPOINTS.SUPPORT_AUDIO,
    createAudioFormData(uri, history),
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return response.data;
};
