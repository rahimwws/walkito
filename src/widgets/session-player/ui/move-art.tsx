import { useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { MoveStage } from './player/dawn-parts';

export function MoveArt({ exerciseId, margin, style }: { exerciseId: string; margin: number; style?: StyleProp<ViewStyle> }) {
  const { width: window } = useWindowDimensions();
  const width = Math.max(0, Math.round(window - margin * 2));
  return <MoveStage exerciseId={exerciseId} width={width} height={Math.round(width * 0.75)} style={style} />;
}
