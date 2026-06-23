import { Text, View } from 'react-native';

import { accentColor, goldDark, primaryColor } from '@/constants/zodiac';

type NumberBallProps = {
  num: number;
  size?: number;
  color?: string;
  isSpecial?: boolean;
};

export function NumberBall({ num, size = 52, color = primaryColor, isSpecial = false }: NumberBallProps) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: isSpecial ? `${goldDark}FF` : `${color}33`,
        borderWidth: isSpecial ? 2.5 : 1.5,
        borderColor: isSpecial ? accentColor : color,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 5,
        shadowColor: isSpecial ? accentColor : color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: isSpecial ? 12 : 6,
        elevation: isSpecial ? 10 : 5,
      }}>
      <Text
        style={{
          fontSize: size * 0.38,
          fontWeight: 'bold',
          color: isSpecial ? '#FFF8DC' : color,
          letterSpacing: 0,
        }}>
        {String(num)}
      </Text>
    </View>
  );
}
