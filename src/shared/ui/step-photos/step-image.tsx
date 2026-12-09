import { useId } from 'react';
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import type { ExerciseStep, StepOverlay } from '@/shared/config';

/** The studio backdrop the photographs are taken on. Exported for a host that
 * draws a card before its photograph is there. */
export const CLIP_BACKDROP = '#ECF0F1';

/** The violet the arrow and the glow are drawn in, in both schemes: they sit on
 * a photograph, not on the page. */
const OVERLAY = '#7C3AED';
const HALO = 'rgba(255,255,255,0.9)';

export type StepImageProps = {
  step: ExerciseStep;
  /** The frame's size. Everything is drawn in it, the photograph fitted whole. */
  width: number;
  height: number;
  /** Flipped for the left foot, the arrow and glow with it. */
  mirrored?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * One step's photograph, fitted whole on the studio backdrop (nothing is
 * cropped), with the step's arrow or glow drawn over it where the manifest puts
 * it. The overlay is drawn here, not baked into the photograph, so it can be
 * moved or dropped without a new picture.
 */
export function StepImage({ step, width, height, mirrored = false, style }: StepImageProps) {
  const natural = Image.resolveAssetSource(step.image);
  const iw = natural?.width ?? width;
  const ih = natural?.height ?? height;
  const scale = Math.min(width / iw, height / ih);
  const w = iw * scale;
  const h = ih * scale;
  const ox = (width - w) / 2;
  const oy = (height - h) / 2;

  return (
    <View style={[{ width, height, backgroundColor: CLIP_BACKDROP }, styles.frame, style]}>
      <View style={[StyleSheet.absoluteFill, mirrored && styles.mirrored]}>
        {/* Sized outright: an Image held only by absoluteFill and "contain" draws at its natural size on iOS (RN 0.88) and shows a corner of the photo. */}
        <Image source={step.image} resizeMode="contain" style={{ width, height }} accessibilityIgnoresInvertColors />
        {step.overlay != null && (
          <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Overlay overlay={step.overlay} ox={ox} oy={oy} w={w} h={h} />
          </Svg>
        )}
      </View>
    </View>
  );
}

function Overlay({ overlay, ox, oy, w, h }: { overlay: StepOverlay; ox: number; oy: number; w: number; h: number }) {
  const gid = 'glow' + useId().replace(/[^a-zA-Z0-9]/g, '');
  if (overlay.type === 'glow') {
    const cx = ox + overlay.x * w;
    const cy = oy + overlay.y * h;
    const r = Math.max(overlay.r * w, 12);
    return (
      <>
        <Defs>
          <RadialGradient id={gid} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={OVERLAY} stopOpacity={0.75} />
            <Stop offset="0.55" stopColor={OVERLAY} stopOpacity={0.35} />
            <Stop offset="1" stopColor={OVERLAY} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={cx} cy={cy} r={r} fill={`url(#${gid})`} />
      </>
    );
  }

  // A curved arrow from (x, y) towards `angle`, bowed to one side the way a
  // hand would draw the movement, with its head along the curve's end.
  const length = Math.max(overlay.length * w, 28);
  const theta = (overlay.angle * Math.PI) / 180;
  const sx = ox + overlay.x * w;
  const sy = oy + overlay.y * h;
  const dx = Math.cos(theta);
  const dy = Math.sin(theta);
  const ex = sx + dx * length;
  const ey = sy + dy * length;
  const bow = length * 0.28;
  const cx = (sx + ex) / 2 - dy * bow;
  const cy = (sy + ey) / 2 + dx * bow;
  const tx = ex - cx;
  const ty = ey - cy;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl;
  const uy = ty / tl;
  const head = Math.max(length * 0.24, 12);
  const wing = (sign: number) => {
    const a = Math.PI * (28 / 180) * sign;
    const rx = -(ux * Math.cos(a) - uy * Math.sin(a));
    const ry = -(ux * Math.sin(a) + uy * Math.cos(a));
    return `${ex + rx * head} ${ey + ry * head}`;
  };
  const stroke = Math.max(w * 0.016, 4);
  const d = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;
  const tip = `M ${wing(1)} L ${ex} ${ey} L ${wing(-1)}`;
  return (
    <>
      <Path d={d} stroke={HALO} strokeWidth={stroke + 4} strokeLinecap="round" fill="none" />
      <Path d={tip} stroke={HALO} strokeWidth={stroke + 4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d={d} stroke={OVERLAY} strokeWidth={stroke} strokeLinecap="round" fill="none" />
      <Path d={tip} stroke={OVERLAY} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  mirrored: { transform: [{ scaleX: -1 }] },
});
