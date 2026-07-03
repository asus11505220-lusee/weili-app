import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProContext } from '@/context/ProContext';
import {
  accentColor,
  backgroundColor,
  cardColor,
  goldDark,
  primaryColor,
  purpleDeep,
  textPrimary,
  textSecondary,
} from '@/constants/zodiac';
import { trackViewSponsorPage } from '@/lib/analytics';

// ── 特權清單 ───────────────────────────────────────────────────
const FEATURES = [
  {
    emoji: '🎯',
    title: '完整解鎖『大樂透』專屬求籤',
    desc: '升級解鎖大樂透求籤功能外，並享有威力彩/今彩539/大樂透無限次求籤',
  },
  {
    emoji: '📊',
    title: '完整解鎖『回測分析中心』',
    desc: '大樂透/威力彩/今彩539歷史回測近15期命中數據一覽無遺',
  },
  {
    emoji: '🚫',
    title: '全面移除應用程式內所有廣告',
    desc: '橫幅廣告與影音獎勵廣告全部移除，全程無打擾清爽體驗',
  },
];


export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const { isPro, purchaseProPackage, restorePurchases } = useProContext();
  const [agreed, setAgreed] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    void trackViewSponsorPage();
  }, []);

  // 若已是 Pro（例如剛購買成功），彈窗後返回
  useEffect(() => {
    if (isPro) {
      Alert.alert('✨ 已成功解鎖', '感謝您的贊助支持！全部功能已為您開啟。', [
        { text: '立即體驗', onPress: () => router.back() },
      ]);
    }
  }, [isPro]);

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      await purchaseProPackage();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '發生未知錯誤，請稍後再試';
      Alert.alert('購買失敗', msg, [{ text: '好' }]);
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      await restorePurchases();
      if (!isPro) {
        Alert.alert('查無記錄', '找不到購買記錄，請確認使用相同的 Google / Apple 帳號。', [{ text: '好' }]);
      }
    } catch {
      Alert.alert('恢復失敗', '請檢查網路後再試一次。', [{ text: '好' }]);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor }}>
      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 10,
          paddingBottom: 12,
          paddingHorizontal: 20,
          flexDirection: 'row',
          alignItems: 'center',
          borderBottomWidth: 1,
          borderBottomColor: `${goldDark}44`,
        }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ padding: 6, minWidth: 36, alignItems: 'flex-start' }}>
          <Text style={{ fontSize: 22, color: textSecondary }}>✕</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 11, letterSpacing: 3, color: accentColor }}>✦  尊榮專業版  ✦</Text>
        </View>
        <View style={{ minWidth: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>

        {/* 主標題 */}
        <View style={{ alignItems: 'center', paddingHorizontal: 24, paddingTop: 28, paddingBottom: 8 }}>
          <Text style={{ fontSize: 40 }}>👑</Text>
          <Text
            style={{
              fontSize: 26,
              fontWeight: 'bold',
              color: textPrimary,
              textAlign: 'center',
              marginTop: 12,
              letterSpacing: 1,
              lineHeight: 38,
            }}>
            支持獨立開發者{'\n'}& 贊助伺服器運作
          </Text>
          <Text style={{ fontSize: 15, color: textSecondary, marginTop: 8, textAlign: 'center', lineHeight: 22 }}>
            一次贊助，完整解鎖全部進階功能
          </Text>
        </View>

        {/* ── Feature Teasers 橫向滑動預覽（真實截圖）── */}
        <Text style={{ fontSize: 12, color: textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 2 }}>
          ← 左右滑動預覽功能 →
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingVertical: 12 }}>
          {[
            require('../../assets/images/teasers/teaser-1.png'),
            require('../../assets/images/teasers/teaser-2.png'),
            require('../../assets/images/teasers/teaser-3.png'),
            require('../../assets/images/teasers/teaser-4.png'),
            require('../../assets/images/teasers/teaser-5.png'),
          ].map((src, i) => (
            <View
              key={i}
              style={{
                borderRadius: 20,
                overflow: 'hidden',
                borderWidth: 1.5,
                borderColor: `${primaryColor}55`,
              }}>
              <Image
                source={src}
                style={{ width: 155, height: 310 }}
                resizeMode="cover"
              />
            </View>
          ))}
        </ScrollView>

        {/* ── 價格橫幅 ── */}
        <View style={{ marginHorizontal: 16, marginBottom: 24 }}>
          <View
            style={{
              borderRadius: 20,
              backgroundColor: `${accentColor}18`,
              borderWidth: 2,
              borderColor: accentColor,
              paddingVertical: 20,
              paddingHorizontal: 16,
              alignItems: 'center',
              shadowColor: accentColor,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.4,
              shadowRadius: 16,
              elevation: 8,
            }}>
            <Text style={{ fontSize: 14, color: textSecondary, letterSpacing: 2 }}>只需贊助一次費用</Text>
            <Text
              style={{
                fontSize: 44,
                fontWeight: 'bold',
                color: accentColor,
                marginVertical: 6,
                letterSpacing: 2,
              }}>
              NT$ 399
            </Text>
            <Text style={{ fontSize: 13, color: textSecondary }}>
              買斷制 · 無訂閱 · 持續享有解鎖資格
            </Text>
          </View>
        </View>

        {/* ── 解鎖特權清單 ── */}
        <View style={{ marginHorizontal: 16 }}>
          <Text style={{ fontSize: 12, color: accentColor, letterSpacing: 2, marginBottom: 14, textAlign: 'center' }}>
            ✦  解鎖全部特權  ✦
          </Text>
          {FEATURES.map((f, i) => (
            <View
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                marginBottom: 12,
                padding: 14,
                borderRadius: 14,
                backgroundColor: `${purpleDeep}88`,
                borderWidth: 1,
                borderColor: `${goldDark}33`,
                gap: 12,
              }}>
              <Text style={{ fontSize: 26 }}>{f.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: textPrimary, marginBottom: 4 }}>
                  {f.title}
                </Text>
                <Text style={{ fontSize: 14, color: textSecondary, lineHeight: 20 }}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── 贊助條款聲明 ── */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 12,
            padding: 16,
            borderRadius: 14,
            backgroundColor: `${purpleDeep}66`,
            borderWidth: 1,
            borderColor: `${goldDark}33`,
          }}>
          <Text style={{ fontSize: 15, color: accentColor, fontWeight: 'bold', marginBottom: 8 }}>
            📋  贊助條款聲明
          </Text>
          <Text style={{ fontSize: 14, color: textSecondary, lineHeight: 22 }}>
            本次升級專業版僅需一次付費贊助。我們保證付費後第一年內，您除了享有上述解鎖回饋外，也將視開發進度，享有免費的回測運算邏輯優化及版面更新。第一年之後，將考量第三方數據源狀態、伺服器維護成本及本程式之開發生命週期等不可抗力因素，作為是否持續提供相關權益之評估依據。本贊助不保證提供終身服務，但只要本程式持續營運並提供更新，您的解鎖狀態將會一直保留。
          </Text>
        </View>

        {/* ── 創始贊助者特別禮遇 ── */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 12,
            padding: 16,
            borderRadius: 14,
            backgroundColor: `${accentColor}12`,
            borderWidth: 1,
            borderColor: `${accentColor}55`,
          }}>
          <Text style={{ fontSize: 15, color: accentColor, fontWeight: 'bold', marginBottom: 8 }}>
            ⭐  創始贊助者特別禮遇
          </Text>
          <Text style={{ fontSize: 14, color: textSecondary, lineHeight: 22 }}>
            為感謝您的早期支持，若未來本開發者有推出全新命理相關 App 或不同種類演算法架構，我們將視當時的平台規範與技術可行性，優先為您規劃封測體驗機會 (Beta Access) 或專屬的升級優惠方案。
          </Text>
        </View>

        {/* ── 資安與免責聲明 ── */}
        <View
          style={{
            marginHorizontal: 16,
            marginTop: 12,
            padding: 16,
            borderRadius: 14,
            backgroundColor: `${purpleDeep}55`,
            borderWidth: 1,
            borderColor: `${goldDark}22`,
          }}>
          <Text style={{ fontSize: 15, color: accentColor, fontWeight: 'bold', marginBottom: 12, letterSpacing: 1 }}>
            ⚖️  資安聲明與免責條款
          </Text>
          {[
            {
              title: '金流安全與退款政策',
              body: '本贊助金流透過 Google Play 官方系統加密處理，本程式絕不攔截或記錄您的任何信用卡等金融資訊。因本升級解鎖屬數位虛擬商品，依平台規範與法規，完成贊助後恕不提供無條件退款。',
            },
            {
              title: '風險提示與責任歸屬',
              body: '本程式之回測與預測數據均基於歷史統計生成，僅供娛樂參考，絕不保證中獎或獲利。任何實體投注決策與財務損失，均由使用者自行承擔。請理性投注，未成年者請勿購買彩券。',
            },
            {
              title: '服務提供現狀',
              body: '系統將盡力維持穩定運作，但若遇第三方數據源中斷、平台政策變更或不可抗力之系統異常，開發者恕不負擔任何連帶賠償責任。',
            },
          ].map((item, i) => (
            <View key={i} style={{ marginBottom: i < 2 ? 14 : 0 }}>
              <Text style={{ fontSize: 14, color: textPrimary, fontWeight: 'bold', marginBottom: 4 }}>
                {item.title}
              </Text>
              <Text style={{ fontSize: 14, color: textSecondary, lineHeight: 22 }}>
                {item.body}
              </Text>
            </View>
          ))}
        </View>

        {/* ── 勾選同意條款 ── */}
        <TouchableOpacity
          onPress={() => setAgreed(!agreed)}
          activeOpacity={0.8}
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            marginHorizontal: 16,
            marginTop: 24,
            gap: 12,
          }}>
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              borderWidth: 2,
              borderColor: agreed ? primaryColor : textSecondary,
              backgroundColor: agreed ? primaryColor : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 1,
            }}>
            {agreed && (
              <Text style={{ color: '#000', fontSize: 13, fontWeight: 'bold', lineHeight: 16 }}>✓</Text>
            )}
          </View>
          <Text style={{ flex: 1, fontSize: 15, color: textSecondary, lineHeight: 22 }}>
            我已詳細閱讀並同意上述贊助條款與免責聲明
          </Text>
        </TouchableOpacity>

        {/* ── 購買按鈕 ── */}
        <View style={{ marginHorizontal: 16, marginTop: 16 }}>
          <TouchableOpacity
            onPress={() => void handlePurchase()}
            disabled={!agreed || purchasing}
            activeOpacity={0.85}
            style={{
              borderRadius: 18,
              paddingVertical: 20,
              alignItems: 'center',
              backgroundColor: agreed && !purchasing ? accentColor : `${accentColor}40`,
              shadowColor: accentColor,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: agreed && !purchasing ? 0.7 : 0,
              shadowRadius: 20,
              elevation: agreed && !purchasing ? 10 : 0,
            }}>
            {purchasing ? (
              <ActivityIndicator color="#000" size="small" />
            ) : (
              <>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: 'bold',
                    color: agreed ? '#000' : textSecondary,
                    letterSpacing: 1,
                  }}>
                  👑  解鎖全功能 - NT$ 399
                </Text>
                {!agreed && (
                  <Text style={{ fontSize: 11, color: textSecondary, marginTop: 5 }}>
                    請先勾選同意條款以繼續
                  </Text>
                )}
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* ── 恢復購買 ── */}
        <TouchableOpacity
          onPress={() => void handleRestore()}
          disabled={restoring}
          style={{ alignItems: 'center', marginTop: 18, paddingBottom: 4 }}>
          {restoring ? (
            <ActivityIndicator size="small" color={textSecondary} />
          ) : (
            <Text
              style={{
                fontSize: 13,
                color: textSecondary,
                textDecorationLine: 'underline',
              }}>
              已購買過？點此恢復購買記錄
            </Text>
          )}
        </TouchableOpacity>

        {/* ── 隱私權政策 ── */}
        <TouchableOpacity
          onPress={() => void Linking.openURL('https://sites.google.com/view/weili539-privacy-policy/%E9%A6%96%E9%A0%81')}
          style={{ alignItems: 'center', paddingVertical: 12, paddingBottom: 4 }}>
          <Text style={{ fontSize: 11, color: `${textSecondary}77`, textDecorationLine: 'underline' }}>
            隱私權政策
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}
