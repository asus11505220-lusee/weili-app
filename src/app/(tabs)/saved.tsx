import { useCallback, useEffect } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SavedItem } from '@/components/saved-item';
import {
  SCROLL_EXTRA_PADDING,
  TAB_BAR_EXTRA_PADDING,
  TAB_MENU_HEIGHT,
  WEB_TAB_MENU_PADDING,
  accentColor,
  backgroundColor,
  goldDark,
  primaryColor,
  textPrimary,
  textSecondary,
  type SavedFortuneItem,
} from '@/constants/zodiac';
import { hydrateSavedFortunes, useMutation, useQuery } from '@/hooks/platform-hooks';
import { showOperationError } from '@/lib/user-feedback';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const scrollBottomPadding =
    Platform.OS === 'web'
      ? WEB_TAB_MENU_PADDING
      : TAB_MENU_HEIGHT + TAB_BAR_EXTRA_PADDING + insets.bottom + SCROLL_EXTRA_PADDING;

  const { data: savedData, loading: savedLoading, refetch: savedRefetch } = useQuery<SavedFortuneItem>(
    'fortunes',
    { is_saved: true },
    { column: 'fortune_date', ascending: false },
  );
  const { mutate: deleteFortune } = useMutation('fortunes', 'delete');

  useEffect(() => {
    hydrateSavedFortunes().then(() => savedRefetch());
  }, [savedRefetch]);

  const handleDelete = useCallback(
    (id: string) => {
      const doDelete = () => {
        deleteFortune({ id })
          .then(() => {
            savedRefetch();
          })
          .catch((err: Error) => {
            showOperationError('刪除失敗', err);
          });
      };

      if (Platform.OS === 'web') {
        if (window.confirm('確認刪除這筆幸運數字？')) {
          doDelete();
        }
      } else {
        Alert.alert('刪除確認', '確認刪除這筆幸運數字？', [
          { text: '取消', style: 'cancel' },
          { text: '刪除', style: 'destructive', onPress: doDelete },
        ]);
      }
    },
    [deleteFortune, savedRefetch],
  );

  const savedList = savedData && savedData.length > 0 ? savedData : [];

  return (
    <View style={{ flex: 1, backgroundColor }}>
      <View
        style={{
          paddingTop: insets.top + 12,
          paddingBottom: 16,
          paddingHorizontal: 20,
          alignItems: 'center',
          borderBottomWidth: 1,
          borderBottomColor: `${goldDark}44`,
        }}>
        <Text style={{ fontSize: 11, letterSpacing: 4, color: accentColor, marginBottom: 4 }}>
          ✦  珍藏寶典  ✦
        </Text>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: textPrimary, letterSpacing: 2 }}>
          我的幸運數字
        </Text>
        <Text style={{ fontSize: 12, color: textSecondary, marginTop: 4 }}>
          {savedList.length > 0 ? `已儲存 ${savedList.length} 組號碼` : '尚無儲存的號碼'}
        </Text>
      </View>

      {savedLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={primaryColor} />
        </View>
      ) : savedList.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
          <Text style={{ fontSize: 64, marginBottom: 20 }}>🔮</Text>
          <Text
            style={{
              fontSize: 18,
              color: textPrimary,
              fontWeight: 'bold',
              textAlign: 'center',
              marginBottom: 10,
              letterSpacing: 1,
            }}>
            收藏夾是空的
          </Text>
          <Text style={{ fontSize: 14, color: textSecondary, textAlign: 'center', lineHeight: 22 }}>
            選擇您的生肖並求籤{'\n'}點擊「儲存幸運數字」{'\n'}將號碼加入收藏
          </Text>
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingTop: 16,
            paddingHorizontal: 16,
            paddingBottom: scrollBottomPadding,
          }}
          showsVerticalScrollIndicator={false}>
          {savedList.map((item) => (
            <SavedItem key={item.id} item={item} onDelete={handleDelete} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
