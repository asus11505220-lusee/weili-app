import mobileAds from 'react-native-google-mobile-ads';

import { shouldUseTestAds } from '@/config/ads';
import { logger } from '@/lib/logger';

export async function initAds(): Promise<void> {
  try {
    if (shouldUseTestAds()) {
      await mobileAds().setRequestConfiguration({
        testDeviceIdentifiers: ['EMULATOR'],
      });
      logger.log('[Ads] 測試模式啟動 – 已套用安全測試廣告 ID');
    }

    await mobileAds().initialize();
  } catch (error) {
    logger.error('[Ads] 初始化失敗:', error);
  }
}
