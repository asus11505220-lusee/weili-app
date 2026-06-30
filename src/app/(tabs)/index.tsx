import { router } from 'expo-router';
import { Alert, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZodiacCard } from '@/components/zodiac-card';
import {
  SCROLL_EXTRA_PADDING,
  TAB_BAR_EXTRA_PADDING,
  TAB_MENU_HEIGHT,
  WEB_TAB_MENU_PADDING,
  ZODIAC_SIGNS,
  accentColor,
  backgroundColor,
  goldDark,
  primaryColor,
  purpleDeep,
  textPrimary,
  textSecondary,
  type ZodiacSign,
} from '@/constants/zodiac';
import { trackUpgradeButtonClicked } from '@/lib/analytics';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const scrollBottomPadding =
    Platform.OS === 'web'
      ? WEB_TAB_MENU_PADDING
      : TAB_MENU_HEIGHT + TAB_BAR_EXTRA_PADDING + insets.bottom + SCROLL_EXTRA_PADDING;

  const handleSelectSign = (sign: ZodiacSign) => {
    router.push(`/fortune/${sign.id}`);
  };

  const handleUpgradePress = () => {
    trackUpgradeButtonClicked();
    const message = '專業版火熱開發中！未來將解鎖「永久去廣告」與「大樂透求籤」及15期回測數據功能，敬請期待！';
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      Alert.alert('👑 升級專業版', message, [{ text: 'OK' }]);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View
        style={{
          paddingTop: insets.top + 12,
          paddingBottom: 16,
          paddingHorizontal: 20,
          alignItems: 'center',
          borderBottomWidth: 1,
          borderBottomColor: `${goldDark}44`,
        }}>
        <Text style={{ fontSize: 11, letterSpacing: 4, color: accentColor, marginBottom: 4 }}>
          ✦  命運的指引  ✦
        </Text>
        <Text style={{ fontSize: 26, fontWeight: 'bold', color: textPrimary, letterSpacing: 2 }}>
          生肖幸運數字
        </Text>
        <Text style={{ fontSize: 12, color: textSecondary, marginTop: 4 }}>
          選擇您的生肖，揭開今日彩券幸運密碼
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 16,
          paddingHorizontal: 12,
          paddingBottom: scrollBottomPadding,
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
        showsVerticalScrollIndicator={false}>
        <View
          style={{
            width: '100%',
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            paddingHorizontal: 4,
          }}>
          {ZODIAC_SIGNS.map((sign) => (
            <ZodiacCard key={sign.id} sign={sign} onPress={handleSelectSign} />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleUpgradePress}
          activeOpacity={0.85}
          style={{
            width: '100%',
            marginTop: 24,
            paddingVertical: 16,
            paddingHorizontal: 20,
            borderRadius: 16,
            backgroundColor: `${primaryColor}22`,
            borderWidth: 1.5,
            borderColor: primaryColor,
            alignItems: 'center',
          }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: accentColor, letterSpacing: 1 }}>
            👑  升級專業版
          </Text>
          <Text style={{ fontSize: 12, color: textSecondary, marginTop: 6, letterSpacing: 0.5 }}>
            去廣告 / 大樂透 / 回測數據
          </Text>
        </TouchableOpacity>

        <View
          style={{
            width: '100%',
            marginTop: 16,
            padding: 16,
            borderRadius: 12,
            backgroundColor: `${purpleDeep}AA`,
            borderWidth: 1,
            borderColor: `${goldDark}44`,
            alignItems: 'center',
          }}>
          <Text style={{ fontSize: 12, color: textSecondary, textAlign: 'center', lineHeight: 20 }}>
            🔮  幸運數字由宇宙星象與生肖能量共同推算{'\n'}僅供娛樂參考，祝您好運連連  🌟
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
