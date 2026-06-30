import { MaterialCommunityIcons, MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  TAB_BAR_EXTRA_PADDING,
  TAB_MENU_HEIGHT,
  goldDark,
  primaryColor,
  textSecondary,
} from '@/constants/zodiac';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          height:
            Platform.OS === 'web'
              ? TAB_MENU_HEIGHT + TAB_BAR_EXTRA_PADDING
              : TAB_MENU_HEIGHT + TAB_BAR_EXTRA_PADDING + insets.bottom,
          paddingBottom:
            Platform.OS === 'web' ? TAB_BAR_EXTRA_PADDING : insets.bottom + TAB_BAR_EXTRA_PADDING,
          paddingTop: 6,
          borderTopWidth: 1,
          borderTopColor: `${goldDark}44`,
          backgroundColor: '#0E0E22',
          shadowColor: primaryColor,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 12,
        },
        tabBarItemStyle: { paddingVertical: 2 },
        tabBarActiveTintColor: primaryColor,
        tabBarInactiveTintColor: textSecondary,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '選擇生肖',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="yin-yang" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: '我的收藏',
          tabBarIcon: ({ color }) => <MaterialIcons name="bookmark" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="backtest"
        options={{
          title: '回測分析',
          tabBarIcon: ({ color }) => <Ionicons name="analytics" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
