import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useRewardedAd } from 'react-native-google-mobile-ads';

import { getRewardedAdUnitId } from '@/config/ads';
import {
  LOTTERY_TYPES,
  ZODIAC_MAP,
  ZODIAC_SIGNS,
  type FortuneResult,
} from '@/constants/zodiac';
import { toAnalyticsLotteryType, trackAdRewardClaimed, trackFortuneDrawn } from '@/lib/analytics';
import { useDailyClicks } from '@/lib/daily-clicks';
import { fetchFortuneFromAPI } from '@/lib/fortune';
import { logger } from '@/lib/logger';
import { showOperationError, showUserMessage } from '@/lib/user-feedback';

const REWARDED_AD_REQUEST_OPTIONS = { requestNonPersonalizedAdsOnly: true } as const;

export function useFortuneDetailState(zodiacId: string, isPro = false) {
  const sign = ZODIAC_MAP[zodiacId] || ZODIAC_SIGNS[0];
  const [lotteryIdx, setLotteryIdx] = useState(0);
  const lotteryTypeObj = LOTTERY_TYPES[lotteryIdx];
  const lotteryType = lotteryTypeObj.id;

  const [fortune, setFortune] = useState<FortuneResult | null>(null);
  const [issueNumber, setIssueNumber] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [watchingAd, setWatchingAd] = useState(false);
  const rewardProcessedRef = useRef(false);

  const { freeClicks, loading: clicksLoading, consumeClick, grantClicksFromAd, refresh } =
    useDailyClicks();

  const adUnitId = Platform.OS === 'web' ? null : getRewardedAdUnitId();
  const { isLoaded, isClosed, isEarnedReward, error, load, show } = useRewardedAd(
    adUnitId,
    REWARDED_AD_REQUEST_OPTIONS,
  );

  useEffect(() => {
    refresh();
  }, [refresh, zodiacId]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    load();
  }, [load]);

  useEffect(() => {
    if (!isClosed) return;
    setWatchingAd(false);
    rewardProcessedRef.current = false;
    load();
  }, [isClosed, load]);

  useEffect(() => {
    if (!isEarnedReward || rewardProcessedRef.current) return;
    rewardProcessedRef.current = true;

    grantClicksFromAd()
      .then(() => {
        trackAdRewardClaimed();
        showUserMessage('🎉 解鎖成功', '廣告觀看完畢，已解鎖 3 次機會！');
      })
      .catch((err: unknown) => {
        rewardProcessedRef.current = false;
        logger.error('Failed to grant clicks from ad:', err);
        showOperationError('解鎖失敗', err);
      });
  }, [isEarnedReward, grantClicksFromAd]);

  useEffect(() => {
    if (!error) return;
    setWatchingAd(false);
    load();
  }, [error, load]);

  const handleGenerate = useCallback(() => {
    setRevealed(false);
    setSaving(true);
    fetchFortuneFromAPI(zodiacId, lotteryType)
      .then((result) => {
        setFortune({
          primaryNumbers: result.primaryNumbers,
          specialNumber: result.specialNumber,
        });
        setIssueNumber(result.issueNumber);
        setRevealed(true);
        setJustSaved(false);
        setSaving(false);
        trackFortuneDrawn(toAnalyticsLotteryType(lotteryType), sign.animal_name);
      })
      .catch((error: Error) => {
        setSaving(false);
        showOperationError('產生失敗', error);
      });
  }, [zodiacId, lotteryType, sign.animal_name]);

  const triggerRewardedAdFlow = useCallback(() => {
    if (Platform.OS === 'web') {
      window.alert('網頁版無法觀看廣告，請使用 App 版本。');
      return;
    }

    if (!isLoaded) {
      showUserMessage('提示', '廣告正在準備中，請稍候再試！');
      load();
      return;
    }

    setWatchingAd(true);
    try {
      show();
    } catch (error) {
      setWatchingAd(false);
      showOperationError('無法顯示廣告', error);
    }
  }, [isLoaded, show, load]);

  const handleGenerateWithAdCheck = useCallback(() => {
    if (clicksLoading || watchingAd) return;

    // Pro 用戶：直接求籤，不消耗次數也不看廣告
    if (isPro) {
      handleGenerate();
      return;
    }

    if (freeClicks > 0) {
      consumeClick()
        .then(({ consumed }) => {
          if (consumed) {
            handleGenerate();
          }
        })
        .catch((error) => {
          logger.error('Failed to consume daily click:', error);
          showOperationError('操作失敗', error);
        });
    } else {
      triggerRewardedAdFlow();
    }
  }, [isPro, clicksLoading, watchingAd, freeClicks, consumeClick, handleGenerate, triggerRewardedAdFlow]);

  useEffect(() => {
    setFortune(null);
    setRevealed(false);
    setJustSaved(false);
    setIssueNumber('');
  }, [lotteryIdx, zodiacId]);

  return {
    sign,
    lotteryIdx,
    setLotteryIdx,
    lotteryType: lotteryTypeObj,
    fortune,
    issueNumber,
    revealed,
    saving,
    setSaving,
    justSaved,
    setJustSaved,
    handleGenerate: handleGenerateWithAdCheck,
    freeClicks,
    watchingAd,
    clicksLoading,
  };
}