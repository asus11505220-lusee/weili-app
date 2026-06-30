import { Dimensions, Platform } from 'react-native';

export const TAB_MENU_HEIGHT = Platform.OS === 'web' ? 56 : 49;
export const TAB_BAR_EXTRA_PADDING = 12;
export const SCROLL_EXTRA_PADDING = 16;
export const WEB_TAB_MENU_PADDING = 90;
export const SCREEN_WIDTH = Dimensions.get('window').width;

export const primaryColor = '#D4AF37';
export const accentColor = '#FFD700';
export const backgroundColor = '#0A0A1A';
export const cardColor = '#16213E';
export const textPrimary = '#F5F0E8';
export const textSecondary = '#A89060';
export const purpleDeep = '#2D1B69';
export const goldDark = '#B8860B';

export const ADMOB_BANNER_ID = 'ca-app-pub-6850404551773556/3327089223';

export type ZodiacSign = {
  id: string;
  sign_name: string;
  animal_name: string;
  emoji: string;
  element: string;
  color: string;
  years: string;
  trait: string;
};

export type LotteryType = {
  id: string;
  label: string;
  primaryMin: number;
  primaryMax: number;
  primaryCount: number;
  specialMin?: number;
  specialMax?: number;
  hasSpecial: boolean;
};

export type FortuneResult = {
  primaryNumbers: number[];
  specialNumber: number | null;
};

export type SavedFortuneItem = {
  id: string;
  zodiac_sign_id: string;
  primary_numbers: number[];
  special_number: number;
  fortune_date: string;
  lottery_type: string;
  issue_number: string;
  is_saved: boolean;
};

export const ZODIAC_SIGNS: ZodiacSign[] = [
  { id: '1', sign_name: 'Rat', animal_name: '鼠', emoji: '🐀', element: '水', color: '#1E90FF', years: '1924, 1936, 1948, 1960, 1972, 1984, 1996, 2008, 2020', trait: '機靈聰慧' },
  { id: '2', sign_name: 'Ox', animal_name: '牛', emoji: '🐂', element: '土', color: '#8B6914', years: '1925, 1937, 1949, 1961, 1973, 1985, 1997, 2009, 2021', trait: '勤勞踏實' },
  { id: '3', sign_name: 'Tiger', animal_name: '虎', emoji: '🐅', element: '木', color: '#FF8C00', years: '1926, 1938, 1950, 1962, 1974, 1986, 1998, 2010, 2022', trait: '勇猛威武' },
  { id: '4', sign_name: 'Rabbit', animal_name: '兔', emoji: '🐇', element: '木', color: '#32CD32', years: '1927, 1939, 1951, 1963, 1975, 1987, 1999, 2011, 2023', trait: '溫柔善良' },
  { id: '5', sign_name: 'Dragon', animal_name: '龍', emoji: '🐉', element: '土', color: '#FFD700', years: '1928, 1940, 1952, 1964, 1976, 1988, 2000, 2012, 2024', trait: '尊貴神聖' },
  { id: '6', sign_name: 'Snake', animal_name: '蛇', emoji: '🐍', element: '火', color: '#9400D3', years: '1929, 1941, 1953, 1965, 1977, 1989, 2001, 2013, 2025', trait: '深謀遠慮' },
  { id: '7', sign_name: 'Horse', animal_name: '馬', emoji: '🐎', element: '火', color: '#FF4500', years: '1930, 1942, 1954, 1966, 1978, 1990, 2002, 2014, 2026', trait: '奔放自由' },
  { id: '8', sign_name: 'Goat', animal_name: '羊', emoji: '🐑', element: '土', color: '#98FB98', years: '1931, 1943, 1955, 1967, 1979, 1991, 2003, 2015, 2027', trait: '溫和藝術' },
  { id: '9', sign_name: 'Monkey', animal_name: '猴', emoji: '🐒', element: '金', color: '#DAA520', years: '1932, 1944, 1956, 1968, 1980, 1992, 2004, 2016, 2028', trait: '靈活多智' },
  { id: '10', sign_name: 'Rooster', animal_name: '雞', emoji: '🐓', element: '金', color: '#FF69B4', years: '1933, 1945, 1957, 1969, 1981, 1993, 2005, 2017, 2029', trait: '勤奮自信' },
  { id: '11', sign_name: 'Dog', animal_name: '狗', emoji: '🐕', element: '土', color: '#A0522D', years: '1934, 1946, 1958, 1970, 1982, 1994, 2006, 2018, 2030', trait: '忠誠守護' },
  { id: '12', sign_name: 'Pig', animal_name: '豬', emoji: '🐖', element: '水', color: '#FF8FA3', years: '1935, 1947, 1959, 1971, 1983, 1995, 2007, 2019, 2031', trait: '真誠富足' },
];

export const LOTTERY_TYPES: LotteryType[] = [
  { id: 'weili',     label: '威力彩', primaryMin: 1, primaryMax: 38, primaryCount: 6, specialMin: 1, specialMax: 8,  hasSpecial: true  },
  { id: 'jincai539', label: '今彩539', primaryMin: 1, primaryMax: 39, primaryCount: 5,                               hasSpecial: false },
  { id: 'lotto',     label: '大樂透', primaryMin: 1, primaryMax: 49, primaryCount: 6, specialMin: 1, specialMax: 49, hasSpecial: true  },
];

export const ZODIAC_MAP: Record<string, ZodiacSign> = Object.fromEntries(
  ZODIAC_SIGNS.map((sign) => [sign.id, sign]),
);
