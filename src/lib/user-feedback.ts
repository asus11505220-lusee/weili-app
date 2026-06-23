import { Alert, Platform } from 'react-native';

import { logger } from '@/lib/logger';

export function showUserMessage(title: string, message: string): void {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

export function showOperationError(title: string, error?: unknown): void {
  logger.error(`[${title}]`, error);

  const message = __DEV__ && error instanceof Error ? error.message : '請檢查網路連線後再試';
  showUserMessage(title, message);
}
