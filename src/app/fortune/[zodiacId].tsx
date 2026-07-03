import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdBanner } from '@/components/ad-banner';
import { NumberBall } from '@/components/number-ball';
import {
  LOTTERY_TYPES,
  SCROLL_EXTRA_PADDING,
  accentColor,
  backgroundColor,
  cardColor,
  goldDark,
  primaryColor,
  purpleDeep,
  textPrimary,
  textSecondary,
} from '@/constants/zodiac';
import { useProContext } from '@/context/ProContext';
import { useFortuneDetailState } from '@/hooks/use-fortune-detail';
import { ensureSavedFortunesHydrated, useMutation } from '@/hooks/platform-hooks';
import { toAnalyticsLotteryType, trackFortuneSaved } from '@/lib/analytics';
import { getTodayStr } from '@/lib/fortune';
import { showOperationError, showUserMessage } from '@/lib/user-feedback';

export default function FortuneDetailScreen() {
  const { zodiacId: zodiacIdParam } = useLocalSearchParams<{ zodiacId: string }>();
  const zodiacId = zodiacIdParam ?? '1';
  const insets = useSafeAreaInsets();
  const { isPro } = useProContext();
  const state = useFortuneDetailState(zodiacId, isPro);
  const { mutate: insertFortune } = useMutation('fortunes', 'insert');

  const scrollHeight = Dimensions.get('window').height - insets.top - insets.bottom;

  const handleSave = useCallback(() => {
    if (!state.fortune || state.justSaved) return;
    state.setSaving(true);
    insertFortune({
      zodiac_sign_id: zodiacId,
      primary_numbers: state.fortune.primaryNumbers,
      special_number: state.fortune.specialNumber || 0,
      fortune_date: getTodayStr(),
      lottery_type: state.lotteryType.id,
      issue_number: state.issueNumber,
      is_saved: true,
    })
      .then(async () => {
        state.setSaving(false);
        state.setJustSaved(true);
        const savedFortunes = await ensureSavedFortunesHydrated();
        const lotteryId = state.lotteryType.id;
        const totalSavedCount = savedFortunes.filter((item) => item.lottery_type === lotteryId).length;
        trackFortuneSaved(toAnalyticsLotteryType(lotteryId), totalSavedCount);
        showUserMessage('✨ 儲存成功', '幸運數字已加入收藏！');
      })
      .catch((err: Error) => {
        state.setSaving(false);
        showOperationError('儲存失敗', err);
      });
  }, [zodiacId, state, insertFortune]);

  // Pro 用戶：無限次數，繞過免費額度限制
  const effectiveFreeClicks = isPro ? 99 : state.freeClicks;

  const buttonText =
    effectiveFreeClicks > 0
      ? state.revealed
        ? '🔄  重新求籤'
        : '🔮  召喚幸運數字'
      : '📺 觀看廣告解鎖 3 次機會';

  const freeClicksDisplay = isPro
    ? '👑 專業版：無限次數召喚'
    : effectiveFreeClicks > 0
      ? `今日剩餘免費召喚次數：${effectiveFreeClicks} 次`
      : '❌ 免費額度已用完，請看廣告解鎖次數';

  const freeClicksColor = isPro ? accentColor : effectiveFreeClicks > 0 ? textSecondary : '#EF4444';

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: 14,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          borderBottomWidth: 1,
          borderBottomColor: `${goldDark}44`,
        }}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 4, marginRight: 12 }}>
          <MaterialIcons name="arrow-back-ios" size={22} color={primaryColor} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 22, fontWeight: 'bold', color: textPrimary, letterSpacing: 1 }}>
            {state.sign.emoji}  {state.sign.animal_name}
          </Text>
          <Text style={{ fontSize: 11, color: textSecondary, marginTop: 2 }}>
            {state.sign.trait} · {state.sign.element}行
          </Text>
        </View>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        style={Platform.OS === 'web' ? { height: scrollHeight - 50, overflow: 'scroll' } : { flex: 1 }}
        contentContainerStyle={{
          paddingTop: 20,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + SCROLL_EXTRA_PADDING + 16,
        }}
        showsVerticalScrollIndicator={false}>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: cardColor,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: `${goldDark}55`,
            marginBottom: 20,
            overflow: 'hidden',
          }}>
          {LOTTERY_TYPES.map((lt, idx) => {
            const isActive = state.lotteryIdx === idx;
            const isLotto = lt.id === 'lotto';
            const locked = isLotto && !isPro;
            return (
              <TouchableOpacity
                key={lt.id}
                onPress={() => {
                  if (locked) {
                    router.push('/paywall');
                    return;
                  }
                  state.setLotteryIdx(idx);
                }}
                style={{
                  flex: 1,
                  paddingVertical: 14,
                  alignItems: 'center',
                  backgroundColor: isActive ? primaryColor : 'transparent',
                  borderRadius: isActive ? 14 : 0,
                }}>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: isActive ? 'bold' : '400',
                    color: isActive ? backgroundColor : locked ? `${textSecondary}66` : textSecondary,
                    letterSpacing: 1,
                  }}>
                  {locked ? '🔒 ' : ''}{lt.label}
                </Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: isActive ? `${backgroundColor}CC` : `${textSecondary}AA`,
                    marginTop: 2,
                  }}>
                  {locked ? 'PRO 限定' : `${lt.primaryCount}個號碼 (1-${lt.primaryMax})${lt.hasSpecial ? ' + 特別號' : ''}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ marginBottom: 16, alignItems: 'center' }}>
          <Text style={{ fontSize: 13, color: freeClicksColor, fontWeight: '600', letterSpacing: 0.5 }}>
            {freeClicksDisplay}
          </Text>
        </View>

        <TouchableOpacity
          onPress={state.handleGenerate}
          disabled={state.saving || state.watchingAd || state.clicksLoading}
          style={{
            backgroundColor: 'transparent',
            borderRadius: 20,
            paddingVertical: 18,
            paddingHorizontal: 28,
            alignItems: 'center',
            borderWidth: 2,
            borderColor: primaryColor,
            marginBottom: 24,
            shadowColor: primaryColor,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 16,
            elevation: 8,
            opacity: state.saving || state.watchingAd || state.clicksLoading ? 0.7 : 1,
          }}>
          <Text style={{ fontSize: 12, color: accentColor, letterSpacing: 3, marginBottom: 4 }}>
            ✦  求籤  ✦
          </Text>
          <Text style={{ fontSize: 22, fontWeight: 'bold', color: textPrimary, letterSpacing: 2 }}>
            {buttonText}
          </Text>
        </TouchableOpacity>

        {state.revealed && state.fortune ? (
          <View>
            {state.issueNumber ? (
              <View style={{ alignItems: 'center', marginBottom: 20, paddingVertical: 12 }}>
                <Text style={{ fontSize: 14, color: '#A096B4', letterSpacing: 1, fontWeight: '500' }}>
                  預測期號：第 {state.issueNumber} 期
                </Text>
              </View>
            ) : null}

            <View
              style={{
                backgroundColor: cardColor,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: `${primaryColor}55`,
                padding: 20,
                marginBottom: 16,
                shadowColor: primaryColor,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                <View
                  style={{
                    width: 4,
                    height: 20,
                    backgroundColor: primaryColor,
                    borderRadius: 2,
                    marginRight: 10,
                  }}
                />
                <Text style={{ fontSize: 14, fontWeight: 'bold', color: primaryColor, letterSpacing: 2 }}>
                  幸運號碼
                </Text>
                <Text style={{ fontSize: 11, color: textSecondary, marginLeft: 8 }}>
                  ( {state.lotteryType.primaryCount} 個 )
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  paddingVertical: 8,
                }}>
                {state.fortune.primaryNumbers.map((num) => (
                  <NumberBall
                    key={String(num)}
                    num={num}
                    size={54}
                    color={state.sign.color}
                    isSpecial={false}
                  />
                ))}
              </View>
            </View>

            {state.lotteryType.hasSpecial &&
            state.fortune.specialNumber !== null &&
            state.fortune.specialNumber !== undefined ? (
              <View
                style={{
                  backgroundColor: `${purpleDeep}EE`,
                  borderRadius: 20,
                  borderWidth: 2,
                  borderColor: `${accentColor}88`,
                  padding: 20,
                  marginBottom: 20,
                  alignItems: 'center',
                  shadowColor: accentColor,
                  shadowOffset: { width: 0, height: 0 },
                  shadowOpacity: 0.5,
                  shadowRadius: 16,
                  elevation: 8,
                }}>
                <View style={{ alignItems: 'center', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ fontSize: 14, fontWeight: 'bold', color: accentColor, letterSpacing: 2 }}>
                      特別號碼
                    </Text>
                    <Text style={{ fontSize: 11, color: textSecondary, marginLeft: 8 }}>( 1 個 )</Text>
                  </View>
                </View>
                <NumberBall num={state.fortune.specialNumber} size={72} color={accentColor} isSpecial />
                <Text style={{ fontSize: 10, color: textSecondary, marginTop: 8, letterSpacing: 1 }}>
                  ⭐  神秘特別號  ⭐
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              onPress={handleSave}
              disabled={state.saving || state.justSaved}
              style={{
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
                backgroundColor: state.justSaved ? `${goldDark}66` : primaryColor,
                marginBottom: 16,
                shadowColor: primaryColor,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.5,
                shadowRadius: 10,
                elevation: 6,
                opacity: state.saving ? 0.7 : 1,
              }}>
              {state.saving ? (
                <ActivityIndicator color={backgroundColor} size="small" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialIcons
                    name={state.justSaved ? 'check-circle' : 'bookmark-add'}
                    size={22}
                    color={state.justSaved ? textSecondary : backgroundColor}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: state.justSaved ? textSecondary : backgroundColor,
                      marginLeft: 8,
                      letterSpacing: 1,
                    }}>
                    {state.justSaved ? '已儲存到收藏' : '💾  儲存幸運數字'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <View
              style={{
                backgroundColor: '#2A1B45',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#EF444444',
                padding: 14,
                marginBottom: 16,
              }}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: 'bold',
                  color: '#EF4444',
                  textAlign: 'center',
                  marginBottom: 8,
                  letterSpacing: 1,
                }}>
                ⚠️  法律聲明與警語  ⚠️
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: '#EF4444',
                  textAlign: 'center',
                  lineHeight: 16,
                  letterSpacing: 0.3,
                }}>
                本程式產生之幸運號碼僅供娛樂參考，不保證中獎。請理性投注，切勿過度沉迷。
              </Text>
            </View>

            {/* Pro 用戶不顯示廣告 */}
            {!isPro && <AdBanner />}

          </View>
        ) : state.saving ? (
          <View style={{ alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 }}>
            <ActivityIndicator size="large" color={accentColor} style={{ marginBottom: 24 }} />
            <Text
              style={{
                fontSize: 20,
                fontWeight: 'bold',
                color: textPrimary,
                marginBottom: 12,
                letterSpacing: 1,
                textAlign: 'center',
              }}>
              正在運算命運密碼...
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: textSecondary,
                textAlign: 'center',
                lineHeight: 26,
                marginBottom: 20,
              }}>
              系統正結合您的生肖星象能量{'\n'}與千期歷史數據進行深度推演{'\n'}請稍候，這不是隨機產號
            </Text>
            <View
              style={{
                backgroundColor: `${primaryColor}22`,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: `${primaryColor}55`,
                paddingVertical: 14,
                paddingHorizontal: 24,
              }}>
              <Text
                style={{
                  fontSize: 13,
                  color: accentColor,
                  textAlign: 'center',
                  lineHeight: 24,
                  letterSpacing: 0.5,
                }}>
                ⏳ 首次計算約需 10～60 秒{'\n'}非隨機產號，系統真的在認真算 🔮
              </Text>
            </View>
          </View>
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 56, marginBottom: 16 }}>✨</Text>
            <Text style={{ fontSize: 16, color: textSecondary, textAlign: 'center', lineHeight: 26 }}>
              選擇彩券類型{'\n'}點擊「召喚幸運數字」{'\n'}揭開屬於您的命運密碼
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}