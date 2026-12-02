/**
 * The leg's nine landmarks (spec C02), in the drawing's own box, `LEG_BOX`
 * points wide and tall. A screen that lays spots over `V3Leg` scales them by
 * the drawing's width over `LEG_BOX.width`. Pure: tested without React Native.
 *
 * The keys are the leg zones of `@/entities/leg-zone`, and what `pain`
 * answers are made of.
 */
export const LEG_BOX = { width: 342, height: 208 } as const;

export type LegLandmark = { x: number; y: number };

export const LEG_LANDMARKS = {
  heel: { x: 91, y: 174 },
  arch: { x: 159, y: 189 },
  ball: { x: 216, y: 200 },
  toes: { x: 266, y: 184 },
  dorsum: { x: 204, y: 147 },
  ankle: { x: 142, y: 128 },
  achilles: { x: 97, y: 120 },
  calf: { x: 79, y: 60 },
  tibia: { x: 162, y: 56 },
} as const satisfies Record<string, LegLandmark>;

export type LegLandmarkKey = keyof typeof LEG_LANDMARKS;

/** The side view of a right lower leg and foot as one outline, toes to the right, in `LEG_BOX`. */
export const LEG_PATH =
  'M118 -8 C114 14 98 34 99 60 C100 86 119 100 121 118 C122 132 103 140 103 158 C103 176 116 186 136 187 C160 188 170 176 190 178 C210 180 222 192 246 192 C268 192 297 196 300 180 C303 166 288 160 272 154 C250 146 226 140 208 127 C192 116 186 106 184 88 C181 62 188 30 186 -8';

/** A landmark in a drawing `width` wide, mirrored for a left leg. */
export function landmarkAt(key: LegLandmarkKey, width: number, mirrored = false): LegLandmark {
  const scale = width / LEG_BOX.width;
  const { x, y } = LEG_LANDMARKS[key];
  return { x: (mirrored ? LEG_BOX.width - x : x) * scale, y: y * scale };
}
