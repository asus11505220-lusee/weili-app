import { Platform } from 'react-native';

import { logger } from '@/lib/logger';

export type AnalyticsLotteryType = '539' | '威力彩' | '大樂透';

const EVENT_FORTUNE_DRAWN = 'fortune_drawn';
const EVENT_FORTUNE_SAVED = 'fortune_saved';
const EVENT_AD_REWARD_CLAIMED = 'ad_reward_claimed';
const EVENT_UPGRADE_BUTTON_CLICKED = 'upgrade_button_clicked';

export function toAnalyticsLotteryType(lotteryId: string): AnalyticsLotteryType {
  if (lotteryId === 'jincai539') return '539';
  if (lotteryId === 'lotto') return '大樂透';
  return '威力彩';
}

type AnalyticsParams = Record<string, string | number>;

type AnalyticsInstance = {
  logEvent: (name: string, params?: AnalyticsParams) => Promise<void>;
  setAnalyticsCollectionEnabled: (enabled: boolean) => Promise<void>;
};

function reportAnalyticsError(context: string, error: unknown): void {
  logger.error(`[Analytics] ${context} failed:`, error);
}

function getAnalytics(): AnalyticsInstance | null {
  if (Platform.OS === 'web') return null;

  try {
    const analyticsModule = require('@react-native-firebase/analytics') as {
      default: () => AnalyticsInstance;
    };
    return analyticsModule.default();
  } catch (error) {
    reportAnalyticsError('載入原生模組', error);
    return null;
  }
}

function logDev(eventName: string, params?: AnalyticsParams) {
  logger.log(`[Analytics] ${eventName}`, params ?? {});
}

export async function initFirebaseAnalytics(): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    const analytics = getAnalytics();
    if (!analytics) return;

    await analytics.setAnalyticsCollectionEnabled(true);
    await analytics.logEvent('app_open');
    logger.log('[Analytics] Firebase Analytics 初始化成功');
  } catch (error) {
    reportAnalyticsError('初始化', error);
  }
}

async function logEvent(eventName: string, params?: AnalyticsParams): Promise<void> {
  logDev(eventName, params);

  if (Platform.OS === 'web') return;

  try {
    const analytics = getAnalytics();
    if (!analytics) return;

    await analytics.logEvent(eventName, params);
    logger.log(`[Analytics] 已送出事件: ${eventName}`);
  } catch (error) {
    reportAnalyticsError(eventName, error);
  }
}

export function trackFortuneDrawn(
  lotteryType: AnalyticsLotteryType,
  zodiacSign: string,
): Promise<void> {
  return logEvent(EVENT_FORTUNE_DRAWN, {
    lottery_type: lotteryType,
    zodiac_sign: zodiacSign,
  });
}

export function trackFortuneSaved(
  lotteryType: AnalyticsLotteryType,
  totalSavedCount: number,
): Promise<void> {
  return logEvent(EVENT_FORTUNE_SAVED, {
    lottery_type: lotteryType,
    total_saved_count: totalSavedCount,
  });
}

export function trackAdRewardClaimed(): Promise<void> {
  return logEvent(EVENT_AD_REWARD_CLAIMED);
}

export function trackUpgradeButtonClicked(): Promise<void> {
  return logEvent(EVENT_UPGRADE_BUTTON_CLICKED);
}
