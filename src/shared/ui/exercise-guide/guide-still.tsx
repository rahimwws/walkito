import { Image, StyleSheet, type ImageStyle, type StyleProp } from 'react-native';

import { exerciseCovers, stepsFor } from '@/shared/config';
import { mirroredFor, type ExerciseSide } from '@/shared/lib/exercise-side';

import { guides } from './sources';

type Props = {
  id: string;
  side?: ExerciseSide;
  style: StyleProp<ImageStyle>;
  fallback?: 'first' | 'last';
  resizeMode?: 'contain' | 'cover';
};

export function guideArtwork(id: string) {
  return Object.hasOwn(guides, id) ? guides[id] : undefined;
}

export function GuideStill({ id, side, style, fallback = 'first', resizeMode = 'contain' }: Props) {
  const guide = guideArtwork(id);
  const steps = guide ? null : stepsFor(id);
  const step = fallback === 'last' ? steps?.at(-1) : steps?.find(pose => pose.image != null);
  const source = guide ? exerciseCovers[id] ?? guide.poster : step?.image;
  if (source == null) return null;
  const flip = mirroredFor(side, guide?.timing.side ?? step?.drawnSide);
  return (
    <Image source={source} accessible={false} accessibilityIgnoresInvertColors fadeDuration={0}
      resizeMode={resizeMode} style={[style, flip && styles.mirrored]} />
  );
}

const styles = StyleSheet.create({
  mirrored: { transform: [{ scaleX: -1 }] },
});
