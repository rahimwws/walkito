import Svg, { Ellipse, Path } from 'react-native-svg';

import { v3Palette } from '@/shared/config';

const BOX = { width: 60, height: 100 } as const;

/** The sole: a ball that narrows to the arch and widens to the heel. */
const SOLE = 'M18 38 C10 40 6 52 12 66 C16 76 14 84 18 91 C24 100 40 99 44 89 C47 81 43 72 47 64 C54 50 50 36 36 34 Z';
/** The five toes, big toe first, in the box. */
const TOES = [
  { cx: 41, cy: 16, rx: 8, ry: 11 },
  { cx: 26, cy: 12, rx: 5.5, ry: 7.5 },
  { cx: 16, cy: 17, rx: 4.8, ry: 6.5 },
  { cx: 8, cy: 25, rx: 4.2, ry: 5.6 },
  { cx: 3.6, cy: 34, rx: 3.5, ry: 4.6 },
] as const;

export type V3FootprintProps = {
  height?: number;
  color?: string;
  mirrored?: boolean;
};

/**
 * A footprint (asset F-02): a sole and five toes in one flat colour, for the
 * place a person is asked to stand or step. A right foot; mirrored, a left.
 */
export function V3Footprint({ height = BOX.height, color = v3Palette.ink, mirrored = false }: V3FootprintProps) {
  const width = (height * BOX.width) / BOX.height;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${BOX.width} ${BOX.height}`} style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d={SOLE} fill={color} />
      {TOES.map((toe, i) => (
        <Ellipse key={i} {...toe} fill={color} />
      ))}
    </Svg>
  );
}
