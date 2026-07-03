import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, { CustomerInfo } from 'react-native-purchases';

import {
  setUserPropertyIsPro,
  trackClickPurchaseButton,
  trackPurchaseSuccess,
} from '@/lib/analytics';
import { logger } from '@/lib/logger';

// ── 請將此處替換為你的 RevenueCat API Key ──────────────────────
// Android: Google Play Console → RevenueCat Dashboard → API Keys
// iOS: App Store Connect → RevenueCat Dashboard → API Keys
const RC_API_KEY_ANDROID = 'goog_RuzbcGCohzNAzpipnnvLGVVLiKC';
const RC_API_KEY_IOS = 'YOUR_REVENUECAT_IOS_API_KEY';

// Key 尚未設定時略過初始化，避免開發期間出現紅字
const IS_RC_CONFIGURED = !RC_API_KEY_ANDROID.startsWith('YOUR_');

const ENTITLEMENT_ID = 'Zodiac Fortune Pro';

// ── Context 型別 ───────────────────────────────────────────────
type ProContextValue = {
  isPro: boolean;
  isLoading: boolean;
  purchaseProPackage: () => Promise<void>;
  restorePurchases: () => Promise<void>;
};

const ProContext = createContext<ProContextValue>({
  isPro: false,
  isLoading: true,
  purchaseProPackage: async () => {},
  restorePurchases: async () => {},
});

export function useProContext(): ProContextValue {
  return useContext(ProContext);
}

// ── 工具函式 ───────────────────────────────────────────────────
function checkIsPro(info: CustomerInfo): boolean {
  return typeof info.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
}

// ── 開發測試用：設為 true 可模擬已購買狀態，上線前必須改回 false ──
const DEBUG_FORCE_PRO = false;

// ── Provider ───────────────────────────────────────────────────
export function ProContextProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(DEBUG_FORCE_PRO);
  const [isLoading, setIsLoading] = useState(true);
  const listenerRef = useRef<((info: CustomerInfo) => void) | null>(null);

  const updateProStatus = useCallback((info: CustomerInfo) => {
    const proStatus = checkIsPro(info);
    setIsPro(proStatus);
    void setUserPropertyIsPro(proStatus);
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' || !IS_RC_CONFIGURED) {
      if (!IS_RC_CONFIGURED) logger.log('[RevenueCat] API Key 尚未設定，略過初始化（開發模式）');
      setIsLoading(false);
      return;
    }

    async function init() {
      try {
        const apiKey = Platform.OS === 'ios' ? RC_API_KEY_IOS : RC_API_KEY_ANDROID;
        Purchases.configure({ apiKey });
        logger.log('[RevenueCat] SDK 初始化成功');

        const info = await Purchases.getCustomerInfo();
        updateProStatus(info);
      } catch (err) {
        logger.error('[RevenueCat] 初始化或 getCustomerInfo 失敗:', err);
      } finally {
        setIsLoading(false);
      }
    }

    void init();

    // 監聽訂閱狀態變化（購買完成後即時更新）
    const onUpdate = (info: CustomerInfo) => updateProStatus(info);
    listenerRef.current = onUpdate;
    Purchases.addCustomerInfoUpdateListener(onUpdate);

    return () => {
      if (listenerRef.current) {
        try {
          Purchases.removeCustomerInfoUpdateListener(listenerRef.current);
        } catch {}
      }
    };
  }, [updateProStatus]);

  const purchaseProPackage = useCallback(async () => {
    if (Platform.OS === 'web') return;

    void trackClickPurchaseButton();

    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.availablePackages[0];
    if (!pkg) throw new Error('找不到可購買的方案，請確認 RevenueCat Dashboard 已設定 Offering');

    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      updateProStatus(customerInfo);
      void trackPurchaseSuccess();
    } catch (err: unknown) {
      // 使用者主動取消不算錯誤
      if (err && typeof err === 'object' && 'userCancelled' in err) {
        if ((err as { userCancelled: boolean }).userCancelled) return;
      }
      throw err;
    }
  }, [updateProStatus]);

  const restorePurchases = useCallback(async () => {
    if (Platform.OS === 'web') return;
    const info = await Purchases.restorePurchases();
    updateProStatus(info);
  }, [updateProStatus]);

  return (
    <ProContext.Provider value={{ isPro, isLoading, purchaseProPackage, restorePurchases }}>
      {children}
    </ProContext.Provider>
  );
}
