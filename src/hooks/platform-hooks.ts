import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { logger } from '@/lib/logger';

type FortuneRecord = {
  id: string;
  zodiac_sign_id: string;
  primary_numbers: number[];
  special_number: number;
  fortune_date: string;
  lottery_type: string;
  issue_number: string;
  is_saved: boolean;
};

const STORAGE_KEY = '@zodiac_fortunes';

let fortunesStore: FortuneRecord[] = [];
let hydrated = false;
let hydratePromise: Promise<void> | null = null;
let mutationChain: Promise<unknown> = Promise.resolve();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function enqueueMutation<T>(fn: () => Promise<T>): Promise<T> {
  const result = mutationChain.then(fn, fn);
  mutationChain = result.catch(() => {});
  return result;
}

async function readFortunesFromStorage(): Promise<FortuneRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as FortuneRecord[];
  } catch (error) {
    logger.error('Failed to read fortunes from storage:', error);
    return fortunesStore;
  }
}

async function persistFortunes() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fortunesStore));
  } catch (error) {
    logger.error('Failed to persist fortunes:', error);
  }
}

export async function hydrateSavedFortunes(): Promise<void> {
  if (hydrated) return;
  if (hydratePromise) return hydratePromise;

  hydratePromise = enqueueMutation(async () => {
    fortunesStore = await readFortunesFromStorage();
    hydrated = true;
    notifyListeners();
  });

  return hydratePromise;
}

export async function ensureSavedFortunesHydrated(): Promise<FortuneRecord[]> {
  await hydrateSavedFortunes();
  return fortunesStore;
}

export function useQuery<T extends Record<string, unknown>>(
  _table: string,
  filter: Partial<T>,
  order?: { column: keyof T; ascending: boolean },
) {
  const [, setTick] = useState(0);
  const [loading, setLoading] = useState(!hydrated);

  useEffect(() => {
    const listener = () => setTick((t) => t + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    hydrateSavedFortunes()
      .catch((error) => logger.error('Failed to hydrate fortunes:', error))
      .finally(() => setLoading(false));
  }, []);

  let data = fortunesStore.filter((item) =>
    Object.entries(filter).every(([key, value]) => item[key as keyof FortuneRecord] === value),
  ) as unknown as T[];

  if (order) {
    data = [...data].sort((a, b) => {
      const av = a[order.column];
      const bv = b[order.column];
      if (av === bv) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      return order.ascending ? (av < bv ? -1 : 1) : av < bv ? 1 : -1;
    });
  }

  const refetch = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  return { data, loading, refetch };
}

export function useMutation(_table: string, operation: 'insert' | 'delete') {
  const mutate = useCallback(
    (payload: Partial<FortuneRecord> & { id?: string }) => {
      if (operation === 'insert') {
        return enqueueMutation(async () => {
          const latest = await readFortunesFromStorage();
          const newItem = { ...payload, id: String(Date.now()) } as FortuneRecord;
          fortunesStore = [...latest, newItem];
          hydrated = true;
          await persistFortunes();
          notifyListeners();
          return newItem;
        });
      }

      if (operation === 'delete') {
        return enqueueMutation(async () => {
          const latest = await readFortunesFromStorage();
          fortunesStore = latest.filter((item) => item.id !== payload.id);
          hydrated = true;
          await persistFortunes();
          notifyListeners();
        });
      }

      return Promise.reject(new Error('Unknown operation'));
    },
    [operation],
  );

  return { mutate };
}
