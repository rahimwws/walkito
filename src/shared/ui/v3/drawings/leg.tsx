import Svg, { Ellipse, Path } from 'react-native-svg';

import { v3Palette } from '@/shared/config';

import { LEG_BOX, LEG_PATH } from './landmarks';

/** The floor shadow under the foot, in `LEG_BOX`. */
const FLOOR = { cx: 204, cy: 194, rx: 112, ry: 7 } as const;
const OUTLINE = 5;

export type V3LegProps = {
  /** The drawing's width; its height follows. `LEG_BOX.width` is the size the landmarks are given in. */
  width?: number;
  /** A left leg: the right one, turned over. */
  mirrored?: boolean;
};

/**
 * A right lower leg and foot from the side (asset F-01): one ink outline, white
 * inside, on a soft floor shadow. Spots go over it at `landmarkAt`; the screen
 * draws and handles those. White inside, so it is only ever drawn on a card.
 */
export function V3Leg({ width = LEG_BOX.width, mirrored = false }: V3LegProps) {
  const height = (width * LEG_BOX.height) / LEG_BOX.width;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${LEG_BOX.width} ${LEG_BOX.height}`}
      style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Ellipse {...FLOOR} fill={v3Palette.ink} fillOpacity={0.08} />
      <Path d={LEG_PATH} fill={v3Palette.surface} stroke={v3Palette.ink} strokeWidth={OUTLINE} strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  );
}
