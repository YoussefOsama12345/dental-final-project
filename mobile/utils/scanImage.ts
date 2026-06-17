import { API_BASE_URL } from '@/constants/api';
import { Image } from 'react-native';

const ABSOLUTE_URI_PATTERN = /^(https?:|file:|content:|data:)/;

export const getScanImageUri = (
  imagePath: string | null | undefined,
  fallbackUri?: string | null
): string | null => {
  if (imagePath) {
    if (ABSOLUTE_URI_PATTERN.test(imagePath)) return imagePath;
    return `${API_BASE_URL}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
  }

  return fallbackUri ?? null;
};

export const preloadScanImage = async (uri: string | null): Promise<void> => {
  if (!uri) return;
  try {
    await Image.prefetch(uri);
  } catch {}
};
