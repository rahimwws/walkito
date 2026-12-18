import { contactHeights, registrations } from './registrations';

export type ArtName = keyof typeof registrations;
export type DemoKind = 'roll' | 'arch';

export function clamp(value: number) {
  'worklet';
  return Math.max(0, Math.min(1, value));
}

export function ease(value: number) {
  'worklet';
  return 0.5 - 0.5 * Math.cos(Math.PI * clamp(value));
}

export function excursion(kind: DemoKind, progress: number) {
  'worklet';
  return kind === 'roll' ? ease(progress) - 2 * ease(progress - 1) : ease(progress / 2);
}

export function contactHeight(q: number) {
  'worklet';
  const step = clamp((q + 1) / 2) * (contactHeights.length - 1);
  const i = Math.min(Math.floor(step), contactHeights.length - 2);
  return contactHeights[i] + (step - i) * (contactHeights[i + 1] - contactHeights[i]);
}

export function demoLayout(kind: DemoKind, width: number, height: number) {
  const [w, h] = registrations.rig.canvas;
  const footWidth = Math.min(width * 0.525, height * (kind === 'roll' ? 1.05 : 0.925) * w / h);
  const scale = footWidth / w;
  const radius = footWidth * 0.116;
  const ground = height * 0.968;
  const left = (width - footWidth) / 2;
  return {
    left, scale, radius, ground,
    footTop: height * 0.94 - scale * h,
    ballX: left + 0.456 * footWidth,
    ballY: ground - radius,
    travel: 0.23 * footWidth,
  };
}

export function fitArt(
  name: ArtName,
  width: number,
  height: number,
  cover: boolean,
  mirror: boolean,
) {
  const [w, h] = registrations[name].canvas;
  const scale = name === 'stretch' ? width / (1.0135 * w)
    : (cover ? Math.max : Math.min)(width / w, height / h);
  const x = name === 'stretch' ? 0 : (width - scale * w) / 2;
  return {
    scale,
    x,
    y: (height - scale * h) / 2,
    transform: [
      { translateX: mirror ? width - x : x },
      { translateY: (height - scale * h) / 2 },
      { scaleX: mirror ? -scale : scale },
      { scaleY: scale },
    ],
  };
}
