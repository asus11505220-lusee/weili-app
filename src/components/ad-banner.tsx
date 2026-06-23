import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { getBannerAdUnitId } from '@/config/ads';

export function AdBanner() {
  if (Platform.OS === 'web') {
    return null;
  }

  const adUnitId = getBannerAdUnitId();

  return (
    <View style={styles.container}>
      <BannerAd
        unitId={adUnitId}
        size={BannerAdSize.BANNER} // 🌟 關鍵修復：改成固定大小，避免 Android 排版引擎崩潰
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingVertical: 10,
    minHeight: 60, // 🌟 關鍵修復：給定最低高度，防呆機制
  },
});