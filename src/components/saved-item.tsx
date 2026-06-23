import { MaterialIcons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

import {
  ZODIAC_MAP,
  ZODIAC_SIGNS,
  accentColor,
  cardColor,
  goldDark,
  primaryColor,
  textPrimary,
  type SavedFortuneItem,
} from '@/constants/zodiac';
import { formatDate } from '@/lib/fortune';

type SavedItemProps = {
  item: SavedFortuneItem;
  onDelete: (id: string) => void;
};

export function SavedItem({ item, onDelete }: SavedItemProps) {
  const sign = ZODIAC_MAP[item.zodiac_sign_id] || ZODIAC_SIGNS[0];
  const nums = Array.isArray(item.primary_numbers) ? item.primary_numbers : [];

  return (
    <View
      style={{
        backgroundColor: cardColor,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: `${goldDark}44`,
        padding: 16,
        marginBottom: 12,
        shadowColor: sign.color,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 12,
          justifyContent: 'space-between',
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 24, marginRight: 8 }}>{sign.emoji}</Text>
          <View>
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: textPrimary, letterSpacing: 1 }}>
              {sign.animal_name} · {sign.sign_name}
            </Text>
            <Text style={{ fontSize: 11, color: '#A096B4', marginTop: 4, letterSpacing: 0.5 }}>
              {item.lottery_type === 'weili'
                ? '威力彩'
                : item.lottery_type === 'jincai539'
                  ? '今彩539'
                  : '未知'}
              {' · 第 '}
              {String(item.issue_number || '')}
              {' 期 · '}
              {formatDate(item.fortune_date)}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => onDelete(item.id)} style={{ padding: 6 }}>
          <MaterialIcons name="delete-outline" size={20} color="#EF4444AA" />
        </TouchableOpacity>
      </View>

      <View style={{ marginBottom: 10 }}>
        <Text style={{ fontSize: 11, color: primaryColor, letterSpacing: 1, marginBottom: 8 }}>
          ▸ 幸運號碼
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {nums.map((num) => (
            <View
              key={String(num)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: `${sign.color}22`,
                borderWidth: 1,
                borderColor: sign.color,
                alignItems: 'center',
                justifyContent: 'center',
                margin: 3,
              }}>
              <Text style={{ fontSize: 13, fontWeight: 'bold', color: sign.color }}>{String(num)}</Text>
            </View>
          ))}
        </View>
      </View>

      {item.lottery_type === 'weili' && item.special_number && item.special_number > 0 ? (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ fontSize: 11, color: accentColor, letterSpacing: 1, marginRight: 10 }}>
            ★ 特別號碼
          </Text>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: `${goldDark}44`,
              borderWidth: 2,
              borderColor: accentColor,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text style={{ fontSize: 15, fontWeight: 'bold', color: accentColor }}>
              {String(item.special_number)}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
