import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Base URL — swap for your deployed domain in production.
// Android emulator maps 10.0.2.2 → the host machine's localhost.
// ---------------------------------------------------------------------------
const DEV_BASE =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

export const API_BASE_URL = __DEV__
  ? DEV_BASE
  : 'https://YOUR_PRODUCTION_API_DOMAIN.com';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LotteryTypeKey = 'lotto' | 'power' | 'daily539';

export type LatestLottoResponse = {
  status: 'ok' | 'error';
  draw_date: string;
  draw_term: string;
  numbers: number[];
  special_number: number | null;
  cached: boolean;
  error_message?: string;
};

export type ZodiacHit = {
  zodiac_id: number;
  hit_count: number;
  has_special: boolean;
};

export type BacktestSummary = {
  max_hits_count: number;
  max_hits_occurrences: number;
};

export type BacktestEntry = {
  draw_term: string;
  draw_date: string;
  zodiac_hits: ZodiacHit[];
};

export type BacktestResponse = {
  status: 'ok' | 'error';
  lottery_type: LotteryTypeKey;
  threshold: number;
  total_periods: number;
  summary: BacktestSummary;
  data: BacktestEntry[];
  cached: boolean;
  error_message?: string;
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const API_KEY = 'Fortune2026-SuperKey';

async function fetchWithTimeout(url: string, ms = 5000): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, {
      signal: ctrl.signal,
      headers: { 'X-API-KEY': API_KEY },
    });
  } finally {
    clearTimeout(timer);
  }
}

function buildError<T extends object>(
  base: T,
  err: unknown,
): T & { status: 'error'; error_message: string } {
  const isAbort = err instanceof Error && err.name === 'AbortError';
  const msg = err instanceof Error ? err.message : String(err);
  return {
    ...base,
    status: 'error' as const,
    error_message: isAbort ? '請求逾時（5 秒），請檢查網路或伺服器狀態' : `連線失敗：${msg}`,
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function getLatestLotto(): Promise<LatestLottoResponse> {
  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/v1/lotto/latest`);
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    return (await res.json()) as LatestLottoResponse;
  } catch (err) {
    return buildError(
      { draw_date: '', draw_term: '', numbers: [], special_number: null, cached: false },
      err,
    );
  }
}

export async function getBacktest(
  type: LotteryTypeKey,
  limit = 15,
  bustCache = false,
): Promise<BacktestResponse> {
  try {
    const bust = bustCache ? '&bust_cache=1' : '';
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/v1/backtest?type=${type}&limit=${limit}${bust}`,
      120_000, // out-of-sample backtest can take up to ~2 min on first run
    );
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    return (await res.json()) as BacktestResponse;
  } catch (err) {
    return buildError(
      {
        lottery_type: type,
        threshold: 2,
        total_periods: 0,
        summary: { max_hits_count: 0, max_hits_occurrences: 0 },
        data: [],
        cached: false,
      },
      err,
    );
  }
}
