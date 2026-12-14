import { Image, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { illustrationFor, posterFor } from '../config/exercise-posters';
import { moveColor, pastel } from './player/kit';

/** The drawings are 16:9. */
const SHAPE = 16 / 9;

/**
 * A move's picture as a card's cover: the figure on the pastel of the part it
 * works, whole, never cropped or enlarged. Sized in numbers from the window
 * (the card's width less its margins) rather than by aspect ratio or fill:
 * a bare-percent image in a card laid out by flex has come out as tall as the
 * photograph's own pixels. The drawing is multiplied into the pastel, so its
 * white ground takes the colour; a move with no drawing shows its still.
 */
export function MoveArt({ exerciseId, margin, style }: { exerciseId: string; margin: number; style?: StyleProp<ViewStyle> }) {
  const { width: window } = useWindowDimensions();
  const width = Math.max(0, Math.round(window - margin * 2));
  const height = Math.round(width / SHAPE);
  const drawing = illustrationFor(exerciseId);
  const source = drawing ?? posterFor(exerciseId);
  if (source == null) return null;
  return (
    <View style={[styles.frame, { width, height, backgroundColor: pastel(moveColor(exerciseId)) }, style]}>
      <Image
        source={source}
        resizeMode={drawing != null ? 'contain' : 'cover'}
        style={[{ width, height }, drawing != null && styles.drawing]}
        accessibilityIgnoresInvertColors
        accessible={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  drawing: { mixBlendMode: 'multiply' },
});
