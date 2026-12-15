import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function useTabBarClearance(): number {
  const insets = useSafeAreaInsets();
  return Platform.OS === 'ios' ? Math.max(94, insets.bottom + 8) : 0;
}
