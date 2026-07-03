import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProContext } from '@/context/ProContext';
import { getBacktest } from '@/services/apiService';
import type {
  BacktestEntry,
  BacktestResponse,
  LotteryTypeKey,
  ZodiacHit,
} from '@/services/apiService';
import {
  SCROLL_EXTRA_PADDING,
  TAB_BAR_EXTRA_PADDING,
  TAB_MENU_HEIGHT,
  WEB_TAB_MENU_PADDING,
  ZODIAC_SIGNS,
  accentColor,
  backgroundColor,
  cardColor,
  goldDark,
  primaryColor,
  purpleDeep,
  textPrimary,
  textSecondary,
} from '@/constants/zodiac';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type TabConfig = { key: LotteryTypeKey; label: string; emoji: string };

const TABS: TabConfig[] = [
  { key: 'lotto', label: '大樂透', emoji: '🎯' },
  { key: 'power', label: '威力彩', emoji: '🌩️' },
  { key: 'daily539', label: '今彩539', emoji: '🔮' },
];


const C = {
  hit2: primaryColor,
  hit3: '#FF9800',
  hit4: '#4CAF50',
  hit5: '#00E676',
  special: '#9C27B0',
  error: '#FF6B6B',
} as const;

const ZODIAC_BY_ID: Record<number, (typeof ZODIAC_SIGNS)[0]> = Object.fromEntries(
  ZODIAC_SIGNS.map((s) => [parseInt(s.id, 10), s]),
);

function hitColor(count: number, hasSpecial: boolean): string {
  if (count >= 5) return C.hit5;
  if (count >= 4) return C.hit4;
  if (count >= 3) return C.hit3;
  if (hasSpecial) return C.special;
  return C.hit2;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ZodiacHitBadge({ hit }: { hit: ZodiacHit }) {
  const sign = ZODIAC_BY_ID[hit.zodiac_id];
  if (!sign) return null;
  const color = hitColor(hit.hit_count, hit.has_special);
  return (
    <View
      style={{
        alignItems: 'center',
        backgroundColor: `${color}1A`,
        borderWidth: 1.5,
        borderColor: color,
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 6,
        minWidth: 62,
      }}>
      <Text style={{ fontSize: 26 }}>{sign.emoji}</Text>
      <Text style={{ fontSize: 20, fontWeight: 'bold', color, lineHeight: 24 }}>
        {hit.hit_count}
      </Text>
      {hit.has_special && (
        <Text style={{ fontSize: 10, color: C.special, marginTop: 1 }}>★特別</Text>
      )}
    </View>
  );
}

function SummaryCard({ data, summaryMinHits = 2 }: { data: BacktestEntry[]; summaryMinHits?: number }) {
  const hitDist: Record<number, number> = {};
  for (const entry of data) {
    for (const hit of entry.zodiac_hits) {
      if (!ZODIAC_BY_ID[hit.zodiac_id]) continue;  // 防禦：過濾掉非 1-12 的無效 zodiac_id
      if (hit.hit_count < summaryMinHits) continue;
      hitDist[hit.hit_count] = (hitDist[hit.hit_count] ?? 0) + 1;
    }
  }
  const levels = Object.keys(hitDist).map(Number).sort((a, b) => b - a);

  return (
    <View
      style={{
        margin: 12,
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 16,
        backgroundColor: `${purpleDeep}CC`,
        borderWidth: 1.5,
        borderColor: `${primaryColor}88`,
        alignItems: 'center',
      }}>
      <Text style={{ fontSize: 11, color: accentColor, letterSpacing: 2, marginBottom: 10 }}>
        ✦  近15期最高命中次數統計  ✦
      </Text>
      {levels.length === 0 ? (
        <Text style={{ fontSize: 12, color: `${textSecondary}88`, paddingVertical: 4 }}>
          近 15 期無符合條件命中
        </Text>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 }}>
          {levels.map((level) => (
            <View key={level} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 2 }}>
              <Text
                style={{
                  fontSize: 30,
                  fontWeight: 'bold',
                  color: hitColor(level, false),
                  lineHeight: 36,
                }}>
                {level}
              </Text>
              <Text style={{ fontSize: 13, color: textSecondary, marginRight: 5 }}>顆</Text>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: primaryColor,
                  lineHeight: 30,
                }}>
                {hitDist[level]}
              </Text>
              <Text style={{ fontSize: 13, color: textSecondary }}>次</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Backtest list item
// ---------------------------------------------------------------------------

function BacktestItem({ item, index }: { item: BacktestEntry; index: number }) {
  return (
    <View
      style={{
        marginHorizontal: 12,
        marginVertical: 4,
        padding: 14,
        borderRadius: 12,
        backgroundColor: index % 2 === 0 ? `${cardColor}EE` : `${purpleDeep}88`,
        borderWidth: 1,
        borderColor: `${goldDark}33`,
      }}>
      <Text style={{ fontSize: 12, color: textSecondary, marginBottom: 10 }}>
        第 {item.draw_term} 期 · {item.draw_date}
      </Text>
      {item.zodiac_hits.length === 0 ? (
        <Text
          style={{
            fontSize: 12,
            color: `${textSecondary}88`,
            textAlign: 'center',
            paddingVertical: 6,
          }}>
          本期無符合條件命中
        </Text>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {item.zodiac_hits.map((hit) => (
            <ZodiacHitBadge key={hit.zodiac_id} hit={hit} />
          ))}
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Screen
// ---------------------------------------------------------------------------

export default function BacktestScreen() {
  const insets = useSafeAreaInsets();
  const { isPro } = useProContext();
  const bottomPad =
    Platform.OS === 'web'
      ? WEB_TAB_MENU_PADDING
      : TAB_MENU_HEIGHT + TAB_BAR_EXTRA_PADDING + insets.bottom + SCROLL_EXTRA_PADDING;

  const [activeTab, setActiveTab] = useState<LotteryTypeKey>('lotto');
  const [backtestData, setBacktestData] = useState<BacktestResponse | null>(null);
  const [backtestLoading, setBacktestLoading] = useState(false);
  const fetchBacktest = useCallback(async (type: LotteryTypeKey, bustCache = false) => {
    setBacktestLoading(true);
    setBacktestData(null);
    const res = await getBacktest(type, 15, bustCache);
    setBacktestData(res);
    setBacktestLoading(false);
  }, []);

  useEffect(() => {
    void fetchBacktest('lotto');
  }, [fetchBacktest]);

  const handleTabPress = useCallback(
    (key: LotteryTypeKey) => {
      setActiveTab(key);
      void fetchBacktest(key);
    },
    [fetchBacktest],
  );

  const renderItem = useCallback(
    ({ item, index }: { item: BacktestEntry; index: number }) => (
      <BacktestItem item={item} index={index} />
    ),
    [],
  );

  const keyExtractor = useCallback((item: BacktestEntry) => item.draw_term, []);

  // ---- Header rendered above the list ----

  const ListHeader = (
    <>
      {/* Summary stats card — appears once data loads */}
      {backtestData?.status === 'ok' && (
        <SummaryCard
          data={backtestData.data}
          summaryMinHits={activeTab === 'lotto' ? 3 : 2}
        />
      )}

      {/* Tab switcher */}
      <View
        style={{
          flexDirection: 'row',
          marginHorizontal: 12,
          marginTop: 8,
          marginBottom: 4,
          borderRadius: 12,
          backgroundColor: `${cardColor}CC`,
          padding: 4,
        }}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => handleTabPress(tab.key)}
              activeOpacity={0.7}
              style={{
                flex: 1,
                paddingVertical: 9,
                borderRadius: 9,
                alignItems: 'center',
                backgroundColor: active ? primaryColor : 'transparent',
              }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: active ? 'bold' : '400',
                  color: active ? '#000' : textSecondary,
                }}>
                {tab.emoji} {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Section header row */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 8,
        }}>
        <Text style={{ fontSize: 12, color: textSecondary }}>近 15 期回測紀錄</Text>
        <TouchableOpacity
          onPress={() => void fetchBacktest(activeTab, true)}
          activeOpacity={0.7}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingVertical: 5,
            paddingHorizontal: 12,
            borderRadius: 8,
            backgroundColor: '#00C85322',
            borderWidth: 1.2,
            borderColor: '#00E676',
          }}>
          <Text style={{ fontSize: 13, color: '#00E676', fontWeight: 'bold' }}>↻ 重新整理</Text>
        </TouchableOpacity>
      </View>

    </>
  );

  // ---- Loading / error / empty states ----

  const ListEmpty = backtestLoading ? (
    <View style={{ padding: 40, alignItems: 'center' }}>
      <ActivityIndicator size="large" color={primaryColor} />
      <Text style={{ color: textSecondary, marginTop: 14, fontSize: 13 }}>
        正在載入回測數據…
      </Text>
      <Text style={{ color: `${textSecondary}88`, marginTop: 6, fontSize: 11, textAlign: 'center' }}>
        首次計算約需 30～120 秒，請耐心等候
      </Text>
    </View>
  ) : backtestData?.status === 'error' ? (
    <View
      style={{
        margin: 12,
        padding: 24,
        borderRadius: 16,
        backgroundColor: '#1A0000',
        borderWidth: 1,
        borderColor: `${C.error}55`,
        alignItems: 'center',
      }}>
      <Text style={{ fontSize: 28, marginBottom: 10 }}>⚠️</Text>
      <Text style={{ color: C.error, fontSize: 14, fontWeight: 'bold', marginBottom: 8 }}>
        無法取得回測數據
      </Text>
      <Text
        style={{ color: textSecondary, fontSize: 12, textAlign: 'center', lineHeight: 20 }}>
        {backtestData.error_message ?? '伺服器維護中，請稍後再試'}
      </Text>
      <TouchableOpacity
        onPress={() => void fetchBacktest(activeTab)}
        style={{
          marginTop: 18,
          paddingVertical: 10,
          paddingHorizontal: 28,
          borderRadius: 10,
          backgroundColor: `${primaryColor}22`,
          borderWidth: 1,
          borderColor: primaryColor,
        }}>
        <Text style={{ color: primaryColor, fontWeight: 'bold' }}>重試</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <View style={{ padding: 32, alignItems: 'center' }}>
      <Text style={{ color: textSecondary, fontSize: 13 }}>尚無回測資料</Text>
    </View>
  );

  // ── 未解鎖：顯示 Paywall 引導畫面 ──────────────────────────────
  if (!isPro) {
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
            ✦  專業版功能  ✦
          </Text>
          <Text style={{ fontSize: 22, fontWeight: 'bold', color: textPrimary, letterSpacing: 2 }}>
            回測分析中心
          </Text>
          <Text style={{ fontSize: 11, color: '#FF4444', marginTop: 4, textAlign: 'center' }}>
            本功能提供之回測數據及生肖分析僅供參考，不保證中獎率。
          </Text>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
          <Text style={{ fontSize: 56, marginBottom: 20 }}>🔒</Text>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: textPrimary, textAlign: 'center', marginBottom: 12, letterSpacing: 1 }}>
            此功能需要專業版
          </Text>
          <Text style={{ fontSize: 14, color: textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: 36 }}>
            解鎖後可查看近 15 期各生肖命中數據{'\n'}分析最佳投注生肖，掌握歷史勝率
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/paywall')}
            activeOpacity={0.85}
            style={{
              paddingVertical: 18,
              paddingHorizontal: 48,
              borderRadius: 18,
              backgroundColor: accentColor,
              shadowColor: accentColor,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.6,
              shadowRadius: 16,
              elevation: 8,
            }}>
            <Text style={{ fontSize: 17, fontWeight: 'bold', color: '#000', letterSpacing: 1 }}>
              👑  升級解鎖 NT$399
            </Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 12, color: textSecondary, marginTop: 14 }}>
            付費贊助 · 完整解鎖
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor }}>
      {/* Screen header */}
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
          ✦  專業版功能  ✦
        </Text>
        <Text style={{ fontSize: 22, fontWeight: 'bold', color: textPrimary, letterSpacing: 2 }}>
          回測分析中心
        </Text>
        <Text style={{ fontSize: 11, color: '#FF4444', marginTop: 4, textAlign: 'center', lineHeight: 16 }}>
          本功能提供之回測數據及生肖分析僅供參考，不保證中獎率。
        </Text>
      </View>

      <FlatList
        data={
          !backtestLoading && backtestData?.status === 'ok' ? backtestData.data : []
        }
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={
          <Text
            style={{
              fontSize: 11,
              color: '#FF4444',
              textAlign: 'center',
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: bottomPad,
              lineHeight: 17,
            }}>
            ⚠️  免責法律聲明：請理性看待，切勿過度沉迷。任何依賴本資料所做出的決定，其風險由使用者自行承擔。
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 0 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
