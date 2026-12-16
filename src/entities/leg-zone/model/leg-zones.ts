/**
 * The leg map's zones, and which one a tap means.
 *
 * Pure, and in its own file for the reason `answers.ts` and `access.ts` are:
 * `leg-map.tsx` imports react-native-svg and cannot load under `bun test`, and
 * this is the part with arithmetic in it. Hit testing is exactly the kind of
 * thing that fails quietly — the first version simply did nothing when a tap
 * missed a thin outline, which read as the map being broken.
 *
 * The import below is type-only and erased, so nothing here loads at runtime
 * that this file's whole point is to avoid.
 */

import type { Key } from '@/shared/lib/i18n';
import { containsPoint } from './leg-anatomy';

export type LegZone =
  | 'calf'
  | 'soleus'
  | 'tibia'
  | 'tib_ant'
  | 'ankle'
  | 'achilles'
  | 'heel'
  | 'dorsum'
  | 'arch'
  | 'ball'
  | 'toes'
  | 'inner_ankle';

/**
 * Every zone a user can report pain in — which is all of them.
 *
 * This started as the six the foot presents in, with the calf and shin drawn as
 * context only. That was wrong twice over: a runner with heel pain very often
 * hurts in the calf and the achilles too, and a drawing where some of what you
 * touch responds and some does not reads as broken rather than as deliberate.
 * If it is drawn, it answers.
 */
export const PAIN_ZONES: readonly LegZone[] = [
  'calf',
  'soleus',
  'tibia',
  'tib_ant',
  'achilles',
  'inner_ankle',
  'heel',
  'dorsum',
  'arch',
  'ball',
  'toes',
];

/**
 * Where each zone's name is written, for the line under the drawing.
 *
 * Keys rather than words, so this module stays pure — the wording is a
 * translation and lives with the other translations, and the zone ids are data
 * this file owns. The caller resolves them, which is also what makes the
 * caption repaint when the language changes rather than on next launch.
 *
 * The names themselves are plain rather than anatomical: the point is that the
 * user recognises the place they just touched, not that a chart would agree.
 * Each language keeps its own register — Russian says «голеностоп» and not
 * «лодыжка», because the second names a bone and the first names the joint
 * that hurts.
 */
export const ZONE_LABEL_KEYS: Readonly<Record<LegZone, Key>> = {
  calf: 'home.zone.calf',
  soleus: 'home.zone.soleus',
  tibia: 'home.zone.tibia',
  tib_ant: 'home.zone.tibAnt',
  ankle: 'home.zone.ankle',
  achilles: 'home.zone.achilles',
  heel: 'home.zone.heel',
  dorsum: 'home.zone.dorsum',
  arch: 'home.zone.arch',
  ball: 'home.zone.ball',
  toes: 'home.zone.toes',
  inner_ankle: 'home.zone.innerAnkle',
};

/**
 * Where each tappable zone lives, in viewBox units.
 *
 * Hit testing goes through these rather than through each path's own `onPress`,
 * and that is the difference between the map working and working "every other
 * time". A tap on an SVG path only counts when it lands inside the filled
 * outline, and these outlines are thin: the achilles is a sliver, the ball of
 * the foot is smaller than a fingertip. Missing by three points did nothing at
 * all, with no feedback to say why.
 *
 * Nearest-centre instead. Every tap in the foot picks the closest zone, so the
 * question becomes "which did they mean" rather than "did they hit it" — which
 * is the honest reading of a finger on a drawing this size.
 */
export const ZONE_CENTRES: Readonly<Partial<Record<LegZone, { x: number; y: number }>>> = {
  calf: { x: 215, y: 460 },
  // The strip of soleus below and in front of the calf — the part of it that
  // shows.
  soleus: { x: 258, y: 820 },
  tibia: { x: 385, y: 700 },
  tib_ant: { x: 455, y: 700 },
  achilles: { x: 268, y: 1260 },
  // No separate centre for `ankle`: its mass sits almost exactly on top of
  // `inner_ankle`, and two centres that close make the nearest-centre test a
  // coin flip. A tap on the ankle resolves to the ankle bone, which is the
  // reading that matters for this condition.
  inner_ankle: { x: 325, y: 1400 },
  heel: { x: 258, y: 1505 },
  arch: { x: 440, y: 1550 },
  dorsum: { x: 570, y: 1455 },
  ball: { x: 595, y: 1575 },
  toes: { x: 750, y: 1575 },
};

/**
 * Where the back of the leg ends and the front begins, in viewBox units.
 *
 * The calf, soleus, achilles and heel lie behind it, everything else in front.
 * The outlook lays its callouts out by this, so a leader never crosses the leg.
 */
export const SHIN_LINE_X = 300;

/**
 * How far off a centre a tap can land and still count, in viewBox units.
 *
 * Generous, because the alternative is the failure this replaced: nothing
 * happening, with no way to tell a miss from a bug. Wide enough that anywhere
 * on the leg resolves to the nearest part of it, tight enough that a tap in the
 * empty margin beside the calf still does nothing.
 */
const HIT_RADIUS = 250;

/** The drawing's viewBox, which a tap has to be converted into — and which
 * anything laid over the map (the outlook's callouts) positions itself by. */
export const LEG_VIEW = { x: 110, y: 40, width: 770, height: 1620 } as const;
const VIEW = LEG_VIEW;

export function zoneAt(px: number, py: number, size: { width: number; height: number }): LegZone | null {
  if (size.width === 0 || size.height === 0) return null;
  const vx = VIEW.x + (px / size.width) * VIEW.width;
  const vy = VIEW.y + (py / size.height) * VIEW.height;

  let best: LegZone | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const zone of PAIN_ZONES) {
    if (containsPoint(zone, vx, vy)) return zone;
    const centre = ZONE_CENTRES[zone];
    if (centre == null) continue;
    const distance = Math.hypot(centre.x - vx, centre.y - vy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = zone;
    }
  }
  return bestDistance <= HIT_RADIUS ? best : null;
}

/**
 * How many places can be marked at once.
 *
 * Three. The relief session runs to four exercises, so a fourth zone could only
 * be honoured by giving some zone nothing — and a list of five aches is not a
 * report the app can act on, it is a description of a bad week. Three is enough
 * to say "heel, and the calf and achilles with it", which is the common picture
 * for this condition.
 */
export const MAX_ZONES = 3;

/**
 * The new selection after tapping `zone`, or null when the tap is refused.
 *
 * Null rather than the unchanged list, so the caller can tell "nothing changed"
 * from "nothing happened" and say so. Silently ignoring the tap is the exact
 * failure the hit testing was just rewritten to remove — a map that does not
 * respond reads as broken, whatever the reason.
 *
 * Deselecting is never refused. Being at the cap is what stops a fourth going
 * in, and the way out of that has to stay open.
 */
export function toggleZone(
  current: readonly LegZone[],
  zone: LegZone,
): readonly LegZone[] | null {
  if (current.includes(zone)) return current.filter((z) => z !== zone);
  if (current.length >= MAX_ZONES) return null;
  return [...current, zone];
}

/** A complaint the way a person says it: "heel", "foot", "achilles", "calf", "shin". */
export type PainArea = 'heel' | 'foot' | 'achilles' | 'calf' | 'shin';

/**
 * Zone to complaint.
 *
 * Grouped the way a person would describe it, not the way the drawing is cut:
 * the arch, the ball, the toes and the inner ankle are all "my foot hurts" to
 * somebody who has not been told otherwise, and the inner ankle is where the
 * tendon that holds the arch up runs.
 */
export const PAIN_AREA_OF: Readonly<Record<LegZone, PainArea>> = {
  heel: 'heel',
  arch: 'foot',
  ball: 'foot',
  toes: 'foot',
  dorsum: 'foot',
  ankle: 'foot',
  inner_ankle: 'foot',
  achilles: 'achilles',
  calf: 'calf',
  soleus: 'calf',
  tibia: 'shin',
  tib_ant: 'shin',
};

const AREAS: readonly string[] = ['heel', 'foot', 'achilles', 'calf', 'shin'];

/**
 * The complaints in a stored pain answer, first touched first, each once.
 *
 * Takes either shape, because both are stored: onboarding saves complaints
 * ("heel", "foot") and the map in Settings saves zones ("arch", "tibia").
 * Anything else — `none`, an old value — is dropped.
 */
export function painAreasOf(values: readonly string[]): PainArea[] {
  const out: PainArea[] = [];
  for (const value of values) {
    const area = Object.prototype.hasOwnProperty.call(PAIN_AREA_OF, value)
      ? PAIN_AREA_OF[value as LegZone]
      : AREAS.includes(value)
        ? (value as PainArea)
        : null;
    if (area != null && !out.includes(area)) out.push(area);
  }
  return out;
}

const WHERE_KEYS: Readonly<Record<PainArea, Readonly<Record<'left' | 'right' | 'both', Key>>>> = {
  heel: { left: 'onboarding.where.heelLeft', right: 'onboarding.where.heelRight', both: 'onboarding.where.heelBoth' },
  foot: { left: 'onboarding.where.footLeft', right: 'onboarding.where.footRight', both: 'onboarding.where.footBoth' },
  achilles: {
    left: 'onboarding.where.achillesLeft',
    right: 'onboarding.where.achillesRight',
    both: 'onboarding.where.achillesBoth',
  },
  calf: { left: 'onboarding.where.calfLeft', right: 'onboarding.where.calfRight', both: 'onboarding.where.calfBoth' },
  shin: { left: 'onboarding.where.shinLeft', right: 'onboarding.where.shinRight', both: 'onboarding.where.shinBoth' },
};

const AREA_KEYS: Readonly<Record<PainArea, Key>> = {
  heel: 'onboarding.reflection.painHeel',
  foot: 'onboarding.reflection.painFoot',
  achilles: 'onboarding.reflection.painAchilles',
  calf: 'onboarding.reflection.painCalf',
  shin: 'onboarding.reflection.painShin',
};

/**
 * The complaint and the side as one name — "Left heel", «Левая пятка»,
 * «Talón izquierdo» — or the complaint alone ("Heel pain") with no side.
 * Whole names per side, because the adjective agrees with the noun in Russian
 * and follows it in Spanish. Null for anything that is not a complaint.
 */
export function whereKey(area: string | null | undefined, side: string | null | undefined): Key | null {
  if (area == null || !AREAS.includes(area)) return null;
  const known = area as PainArea;
  if (side === 'left' || side === 'right' || side === 'both') return WHERE_KEYS[known][side];
  return AREA_KEYS[known];
}
