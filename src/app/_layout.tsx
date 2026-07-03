import { NavigationBar } from 'expo-navigation-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Platform, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProContextProvider } from '@/context/ProContext';
import { hydrateSavedFortunes } from '@/hooks/platform-hooks';
import { backgroundColor } from '@/constants/zodiac';
import { initFirebaseAnalytics } from '@/lib/analytics';
import { hydrateDailyClicks } from '@/lib/daily-clicks';
import { initAds } from '@/lib/ads-init';
import { logger } from '@/lib/logger';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    void Promise.allSettled([
      initFirebaseAnalytics(),
      initAds(),
      hydrateSavedFortunes(),
      hydrateDailyClicks(),
    ]).then((results) => {
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          logger.error(`[Bootstrap] task ${index} failed:`, result.reason);
        }
      });
      SplashScreen.hideAsync();
    });

    if (Platform.OS === 'android') {
      NavigationBar.setHidden(true);
      NavigationBar.setStyle('dark');
    }
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={backgroundColor} translucent />
      {Platform.OS === 'android' ? <NavigationBar hidden style="dark" /> : null}
      <ProContextProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="fortune/[zodiacId]" />
          <Stack.Screen name="paywall" />
        </Stack>
      </ProContextProvider>
    </SafeAreaProvider>
  );
}
