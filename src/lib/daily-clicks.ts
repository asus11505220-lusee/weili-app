import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { getTodayStr } from '@/lib/fortune';
import { logger } from '@/lib/logger';

const STORAGE_KEY = '@zodiac_daily_clicks';
const INTEGRITY_SALT = 'zf_daily_v1';
export const DAILY_FREE_CLICKS = 3;

type DailyClicksState = {
  freeClicks: number;
  lastUpdatedDate: string;
};

type PersistedDailyClicks = {
  data: DailyClicksState;
  checksum: string;
  lastSeenDate: string;
};

let state: DailyClicksState = {
  freeClicks: DAILY_FREE_CLICKS,
  lastUpdatedDate: getTodayStr(),
};
let lastSeenDate = getTodayStr();
let hydrated = false;
let hydratePromise: Promise<DailyClicksState> | null = null;
let mutationChain: Promise<unknown> = Promise.resolve();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribeDailyClicks(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getFreeClicksSnapshot(): number {
  return state.freeClicks;
}

function compareDateStrings(a: string, b: string): number {
  return a.localeCompare(b);
}

function computeChecksum(data: DailyClicksState): string {
  const payload = `${INTEGRITY_SALT}:${data.freeClicks}:${data.lastUpdatedDate}`;
  let hash = 0;
  for (let i = 0; i < payload.length; i += 1) {
    hash = (hash << 5) - hash + payload.charCodeAt(i);
    hash |= 0;
  }
  return String(hash);
}

function clampFreeClicks(value: number): number {
  return Math.max(0, Math.min(DAILY_FREE_CLICKS, value));
}

function createPersistedPayload(data: DailyClicksState, seenDate: string): PersistedDailyClicks {
  return {
    data,
    checksum: computeChecksum(data),
    lastSeenDate: seenDate,
  };
}

function verifyPersistedPayload(payload: PersistedDailyClicks): boolean {
  return payload.checksum === computeChecksum(payload.data);
}

function applyDailyReset(
  data: DailyClicksState,
  seenDate: string,
): { data: DailyClicksState; lastSeenDate: string } {
  const today = getTodayStr();

  if (compareDateStrings(today, seenDate) < 0) {
    return {
      data: {
        freeClicks: clampFreeClicks(data.freeClicks),
        lastUpdatedDate: data.lastUpdatedDate,
      },
      lastSeenDate: seenDate,
    };
  }

  const nextSeenDate = compareDateStrings(today, seenDate) > 0 ? today : seenDate;

  if (data.lastUpdatedDate !== today) {
    return {
      data: { freeClicks: DAILY_FREE_CLICKS, lastUpdatedDate: today },
      lastSeenDate: nextSeenDate,
    };
  }

  return {
    data: {
      freeClicks: clampFreeClicks(data.freeClicks),
      lastUpdatedDate: data.lastUpdatedDate,
    },
    lastSeenDate: nextSeenDate,
  };
}

function enqueueMutation<T>(fn: () => Promise<T>): Promise<T> {
  const result = mutationChain.then(fn, fn);
  mutationChain = result.catch(() => {});
  return result;
}

async function persistDailyClicks(next: DailyClicksState, seenDate: string) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(createPersistedPayload(next, seenDate)));
}

async function readDailyClicksFromStorage(): Promise<PersistedDailyClicks | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as PersistedDailyClicks | DailyClicksState;
    if ('checksum' in parsed && 'data' in parsed && 'lastSeenDate' in parsed) {
      if (!verifyPersistedPayload(parsed)) {
        logger.warn('[DailyClicks] Checksum mismatch – resetting to safe defaults');
        return null;
      }
      return parsed;
    }

    const legacy = parsed as DailyClicksState;
    return createPersistedPayload(legacy, legacy.lastUpdatedDate);
  } catch (error) {
    logger.error('Failed to read daily clicks:', error);
    return null;
  }
}

export async function hydrateDailyClicks(): Promise<DailyClicksState> {
  if (hydrated) return state;
  if (hydratePromise) return hydratePromise;

  hydratePromise = enqueueMutation(async () => {
    const stored = await readDailyClicksFromStorage();
    const base = stored?.data ?? { freeClicks: DAILY_FREE_CLICKS, lastUpdatedDate: getTodayStr() };
    const seenDate = stored?.lastSeenDate ?? getTodayStr();
    const next = applyDailyReset(base, seenDate);
    state = next.data;
    lastSeenDate = next.lastSeenDate;
    hydrated = true;

    if (
      !stored ||
      next.data.freeClicks !== stored.data.freeClicks ||
      next.data.lastUpdatedDate !== stored.data.lastUpdatedDate ||
      next.lastSeenDate !== stored.lastSeenDate
    ) {
      await persistDailyClicks(next.data, next.lastSeenDate);
    }

    notifyListeners();
    return state;
  });

  return hydratePromise;
}

export async function refreshDailyClicks(): Promise<DailyClicksState> {
  return enqueueMutation(async () => {
    await hydrateDailyClicks();
    const next = applyDailyReset(state, lastSeenDate);
    if (
      next.data.freeClicks !== state.freeClicks ||
      next.data.lastUpdatedDate !== state.lastUpdatedDate ||
      next.lastSeenDate !== lastSeenDate
    ) {
      state = next.data;
      lastSeenDate = next.lastSeenDate;
      await persistDailyClicks(state, lastSeenDate);
      notifyListeners();
    }
    return state;
  });
}

export async function consumeDailyClick(): Promise<{ consumed: boolean; remaining: number }> {
  return enqueueMutation(async () => {
    await hydrateDailyClicks();
    const today = getTodayStr();
    const current = applyDailyReset(state, lastSeenDate);

    if (
      current.data.freeClicks !== state.freeClicks ||
      current.data.lastUpdatedDate !== state.lastUpdatedDate ||
      current.lastSeenDate !== lastSeenDate
    ) {
      state = current.data;
      lastSeenDate = current.lastSeenDate;
    }

    if (state.freeClicks <= 0) {
      await persistDailyClicks(state, lastSeenDate);
      notifyListeners();
      return { consumed: false, remaining: 0 };
    }

    state = { freeClicks: state.freeClicks - 1, lastUpdatedDate: today };
    lastSeenDate = compareDateStrings(today, lastSeenDate) > 0 ? today : lastSeenDate;
    notifyListeners();
    await persistDailyClicks(state, lastSeenDate);
    return { consumed: true, remaining: state.freeClicks };
  });
}

export async function grantDailyClicksFromAd(): Promise<number> {
  return enqueueMutation(async () => {
    await hydrateDailyClicks();
    const today = getTodayStr();
    state = { freeClicks: DAILY_FREE_CLICKS, lastUpdatedDate: today };
    lastSeenDate = compareDateStrings(today, lastSeenDate) > 0 ? today : lastSeenDate;
    notifyListeners();
    await persistDailyClicks(state, lastSeenDate);
    return state.freeClicks;
  });
}

export function useDailyClicks() {
  const freeClicks = useSyncExternalStore(
    subscribeDailyClicks,
    getFreeClicksSnapshot,
    getFreeClicksSnapshot,
  );
  const [loading, setLoading] = useState(!hydrated);

  const refresh = useCallback(() => refreshDailyClicks(), []);

  useEffect(() => {
    refreshDailyClicks()
      .catch((error) => logger.error('Failed to refresh daily clicks:', error))
      .finally(() => setLoading(false));
  }, []);

  return {
    freeClicks,
    loading,
    consumeClick: consumeDailyClick,
    grantClicksFromAd: grantDailyClicksFromAd,
    refresh,
  };
}
