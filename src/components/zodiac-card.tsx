import { Text, TouchableOpacity, View } from 'react-native';

import {
  SCREEN_WIDTH,
  cardColor,
  goldDark,
  textPrimary,
  textSecondary,
  type ZodiacSign,
} from '@/constants/zodiac';

type ZodiacCardProps = {
  sign: ZodiacSign;
  onPress: (sign: ZodiacSign) => void;
};

export function ZodiacCard({ sign, onPress }: ZodiacCardProps) {
  const cardSize = Math.floor((SCREEN_WIDTH - 52) / 3);

  return (
    <TouchableOpacity
      onPress={() => onPress(sign)}
      style={{
        width: cardSize,
        height: cardSize + 16,
        margin: 4,
        borderRadius: 16,
        backgroundColor: cardColor,
        borderWidth: 1,
        borderColor: `${goldDark}66`,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: sign.color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
      }}>
      <View
        style={{
          width: cardSize * 0.52,
          height: cardSize * 0.52,
          borderRadius: cardSize * 0.26,
          backgroundColor: `${sign.color}22`,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 4,
        }}>
        <Text style={{ fontSize: cardSize * 0.3 }}>{sign.emoji}</Text>
      </View>
      <Text style={{ fontSize: 20, fontWeight: 'bold', color: textPrimary, letterSpacing: 2 }}>
        {sign.animal_name}
      </Text>
      <Text style={{ fontSize: 10, color: textSecondary, marginTop: 2 }}>{sign.element}行</Text>
    </TouchableOpacity>
  );
}
