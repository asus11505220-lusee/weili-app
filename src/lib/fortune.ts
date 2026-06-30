import { logger } from '@/lib/logger';

export function formatDate(d: string | Date) {
  const date = new Date(d);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

export function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const API_KEY = process.env.EXPO_PUBLIC_FORTUNE_API_KEY ?? 'Fortune2026-SuperKey';
const API_BASE_URL =
  process.env.EXPO_PUBLIC_FORTUNE_API_URL ?? 'https://weili-api-1044661312263.asia-east1.run.app';

export function fetchFortuneFromAPI(
  zodiacId: string,
  lotteryTypeStr: string,
): Promise<{
  primaryNumbers: number[];
  specialNumber: number | null;
  issueNumber: string;
}> {
  return new Promise((resolve, reject) => {
    const endpoint =
      lotteryTypeStr === 'weili' ? '/generate' :
      lotteryTypeStr === 'lotto' ? '/generate_lotto' :
      '/generate_539';
    const url = `${API_BASE_URL}${endpoint}?zodiac_id=${zodiacId}`;

    const attemptFetch = (retriesLeft: number) => {
      const fetchPromise = fetch(url, {
        method: 'GET',
        headers: {
          'X-API-KEY': API_KEY,
          'Content-Type': 'application/json',
        },
      });

      const timeoutPromise = new Promise<never>((_, rejectTimeout) => {
        setTimeout(() => {
          rejectTimeout(new Error('伺服器冷啟動中或連線逾時'));
        }, 20000);
      });

      Promise.race([fetchPromise, timeoutPromise])
        .then((response) => {
          if (!response.ok) {
            throw new Error(`伺服器錯誤狀態碼: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          const primary =
            data.zone1 && Array.isArray(data.zone1)
              ? data.zone1
              : data.zone_1 && Array.isArray(data.zone_1)
                ? data.zone_1
                : [];
          const special = data.zone2 !== undefined && data.zone2 !== null ? data.zone2 : null;
          const issue = data.issue_number || data.issue || '';

          if (data.status === 'error') {
            throw new Error(`雲端伺服器內部錯誤：\n${data.message || JSON.stringify(data)}`);
          }
          if (!primary || primary.length === 0) {
            throw new Error(`連線成功，但格式異常！回傳內容：\n${JSON.stringify(data)}`);
          }

          resolve({
            primaryNumbers: primary,
            specialNumber: special,
            issueNumber: issue,
          });
        })
        .catch((error: Error) => {
          if (retriesLeft > 0) {
            logger.log(`連線中斷或超時，等待 5 秒後自動重試... (剩餘次數: ${retriesLeft})`);
            setTimeout(() => {
              attemptFetch(retriesLeft - 1);
            }, 5000);
          } else {
            reject(error);
          }
        });
    };

    attemptFetch(3);
  });
}
