import { useWindowDimensions } from 'react-native';

export function useSingleColumn(inset = false) {
  const { width, fontScale } = useWindowDimensions();
  return fontScale > (width < 400 || inset ? 1.1 : 1.3);
}
