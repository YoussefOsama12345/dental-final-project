import * as Updates from 'expo-updates';
import { Platform } from 'react-native';

export const reloadApp = async (): Promise<void> => {
  try {
    await Updates.reloadAsync();
  } catch {
    if (__DEV__) {
      const DevSettings = require('react-native/Libraries/Utilities/DevSettings').default;
      if (Platform.OS !== 'web' && DevSettings?.reload) {
        DevSettings.reload();
      }
    }
  }
};
