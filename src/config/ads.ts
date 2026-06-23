import { Platform } from 'react-native';
import { TestIds } from 'react-native-google-mobile-ads';

const PRODUCTION = {
  android: {
    banner: 'ca-app-pub-6850404551773556/3327089223',
    rewarded: 'ca-app-pub-6850404551773556/8591172589',
  },
  ios: {
    banner: '',
    rewarded: '',
  },
} as const;

type AdFormat = 'banner' | 'rewarded';

export function shouldUseTestAds(): boolean {
  const forceTestAds = process.env.EXPO_PUBLIC_FORCE_TEST_ADS === 'true';
  return __DEV__ || forceTestAds;
}

export function resolveAdUnitId(format: AdFormat): string {
  if (shouldUseTestAds()) {
    return format === 'banner' ? TestIds.BANNER : TestIds.REWARDED;
  }

  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  return PRODUCTION[platform][format];
}

export const getBannerAdUnitId = () => resolveAdUnitId('banner');
export const getRewardedAdUnitId = () => resolveAdUnitId('rewarded');
