import type { AccentName } from '@/shared/config';
import { hasPhotos } from '@/shared/config/photos';
import { ACHILLES_RELIEF, IMPACT_MOVES, doseSeconds, selectedDose, type CountedMove, type PlanDose } from '@/shared/lib/exercise-dose';
import { dosePerSide } from '@/shared/lib/exercise-side';
import { strengthDose } from '@/shared/lib/strength';
import type { Key } from '@/shared/lib/i18n';

export const PICKED_SETS = ['at_work', 'pre_gym', 'pre_run', 'pre_football', 'pre_tennis', 'strength'] as const;
export const PROGRAMME_SETS = ['pre_run_calm', 'pre_basketball', 'strength_start', 'balance', 'after_shift', 'foot_balance'] as const;
export type ProtocolId = 'flare' | 'post_run' | 'morning' | 'first_steps' | (typeof PICKED_SETS)[number] | (typeof PROGRAMME_SETS)[number];

const FREE_PAIN_RELIEF = false;

export function openToEveryone(id: ProtocolId | 'aching', freePainRelief = FREE_PAIN_RELIEF) {
  return id === 'morning' || id === 'first_steps' || (freePainRelief && (id === 'aching' || id === 'flare'));
}

/** Where the user will be standing, sitting or lying while they run it. */
export type ProtocolPosition = 'seated' | 'standing' | 'in_bed';

export type ProtocolStep = {
  /** Catalogue id. The photographs and the cue are looked up from it, so a
   * protocol cannot name a move the catalogue has no photographs of. */
  readonly exerciseId: string;
  readonly dose?: PlanDose;
  readonly restAfter?: number;
  readonly seconds: number;
  /**
   * Halfway through, change feet.
   *
   * The same mechanism the programme's per-side moves already use: the player
   * splits the time, names the foot, and taps once at the switch. Written per
   * step rather than read from the catalogue's `perSide`, because a protocol
   * sets its own dose — a single-leg hold is forty-five seconds here and a
   * different length in the plan.
   */
  readonly switchAtHalf?: boolean;
  readonly fixedSide?: 'left' | 'right';
};

export type Protocol = {
  readonly id: ProtocolId;
  readonly minutes: number;
  readonly position: ProtocolPosition;
  /** An existing accent, matched to the day type that means the same thing. */
  readonly accent: AccentName;
  readonly titleKey: Key;
  /** The one line shown in the player. Sets the intent before the first move. */
  readonly cueKey: Key;
  readonly steps: readonly ProtocolStep[];
  readonly fixedDosePerFoot?: boolean;
  /** Runnable without paying: the flare (`FREE_PROTOCOL`) and the morning stretch. */
  readonly free: boolean;
  /** Open to everybody, including somebody who has not bought and is looking
   * around: the first-steps routine, the free morning the first session
   * promises. The one routine `routineLocked` never closes. */
  readonly everyone?: boolean;
};

/**
 * Whether a routine is closed to somebody now: without access only the free
 * ones open, and while looking around (before any purchase) not even those,
 * except the routine that is open to everybody. One rule for the cards, the
 * routine's own page, the Exercises tab and the player's gate.
 */
export function routineLocked(protocol: Pick<Protocol, 'free' | 'everyone'>, access: { entitled: boolean; looking: boolean }): boolean {
  if (access.entitled || protocol.everyone === true) return false;
  return !protocol.free || access.looking;
}

/**
 * The flare protocol is free. The morning stretch is the other free one — the
 * paywall promises it stays free after access ends (`offer.freeLine`).
 *
 * Not generosity. The moment somebody's foot is bad is the moment they are
 * most likely to delete the app, and the moment real help buys the most trust.
 * Somebody who got relief for free in a bad hour converts better than somebody
 * who met a paywall while in pain.
 */
export const FREE_PROTOCOL: ProtocolId = 'flare';

/**
 * Running a protocol never advances the plan.
 *
 * A constant rather than a comment because it is the kind of rule that gets
 * broken by accident: the completion path runs through the same player as a
 * real session, and wiring it to the same "done" would silently tick off a day
 * the user has not trained. The tests assert against this.
 */
export const PROTOCOLS_ADVANCE_PROGRAM = false;

/**
 * The flare protocol loads nothing.
 *
 * Stated as a rule so a test can hold it. Adding a heel raise here would be an
 * easy, plausible edit — they are the most effective exercise in the catalogue
 * — and the worst possible one to hand somebody mid-flare, because they are the
 * two moves that load the fascia. Standing is out for the same reason.
 */
const FLARE_FORBIDS = { loadsFascia: true, standing: true } as const;
export const FLARE_RULES = FLARE_FORBIDS;

const programmeDoses = {
  heel_raise_double: { sets: 3, reps: 10, repSec: 3 },
  short_foot_seated: { sets: 2, reps: 6, holdSec: 5 },
  short_foot_double: { sets: 2, reps: 6, holdSec: 5 },
  short_foot_single: { sets: 2, reps: 6, holdSec: 5 },
  single_leg_hold: { sets: 2, holdSec: 20 },
  balance_pillow: { sets: 2, holdSec: 30 },
  big_toe_lift: { sets: 2, reps: 6, repSec: 3 },
  band_inversion: { sets: 3, reps: 15, repSec: 3 },
};

export function counted(exerciseId: CountedMove | keyof typeof programmeDoses, changes?: Partial<PlanDose>): ProtocolStep {
  const base = selectedDose(exerciseId) ?? programmeDoses[exerciseId as keyof typeof programmeDoses];
  const dose = { ...base, perSide: dosePerSide(exerciseId), ...changes };
  return { exerciseId, seconds: doseSeconds(dose), switchAtHalf: dose.perSide, dose };
}

function ankleRocks(reps: 6 | 8): ProtocolStep {
  return counted('ankle_rocks', { sets: 1, reps });
}

const march = timedStep('march_heel_raise', 40);
const splitFive = counted('split_squat', { sets: 1, reps: 5 });
const sideHops = counted('side_hop_hold', { sets: 1 });

const PERSONAL: readonly Omit<Protocol, 'minutes'>[] = [
  {
    id: 'pre_run_calm', position: 'standing', accent: 'teal', free: false,
    titleKey: 'programme.name.pre_run_calm', cueKey: 'programme.calm',
    steps: [ankleRocks(8), timedStep('heel_raise_double', 30), timedStep('fascia_stretch', 40)],
  },
  {
    id: 'pre_basketball', position: 'standing', accent: 'blue', free: false,
    titleKey: 'programme.name.pre_basketball', cueKey: 'relief.warmUp',
    steps: [march, ankleRocks(6), splitFive, counted('pogo_hops', { sets: 1 }), sideHops, counted('star_reach')],
  },
  {
    id: 'strength_start', position: 'standing', accent: 'violet', free: false,
    titleKey: 'programme.name.strength_start', cueKey: 'programme.start',
    steps: [counted('heel_raise_double', { sets: 2 }), counted('short_foot_seated')],
  },
  {
    id: 'balance', position: 'standing', accent: 'blue', free: false,
    titleKey: 'programme.name.balance', cueKey: 'programme.balance',
    steps: [counted('single_leg_hold'), counted('star_reach', { sets: 3 })],
  },
  {
    id: 'after_shift', position: 'seated', accent: 'teal', free: false,
    titleKey: 'programme.name.after_shift', cueKey: 'programme.shift',
    steps: [timedStep('foot_roll', 120), timedStep('sole_massage', 60), timedStep('fascia_stretch', 60)],
  },
  {
    id: 'foot_balance', position: 'seated', accent: 'blue', free: false,
    titleKey: 'programme.name.foot_balance', cueKey: 'programme.foot',
    steps: [counted('big_toe_lift'), counted('short_foot_seated')],
  },
];

const WRITTEN: readonly Omit<Protocol, 'minutes'>[] = [
  {
    id: 'flare',
    position: 'seated',
    // The same red the leg map marks a painful zone with. It means the same
    // thing here, which is the only reason to reuse it.
    accent: 'red',
    titleKey: 'quick.flare.title',
    cueKey: 'quick.flare.cue',
    free: true,
    steps: [
      timedStep('foot_roll', 120),
      timedStep('fascia_stretch', 60),
    ],
  },
  {
    id: 'pre_gym',
    position: 'standing',
    accent: 'violet',
    titleKey: 'relief.how.pre_gym',
    cueKey: 'relief.warmUp',
    free: false,
    steps: [march, ankleRocks(8), counted('split_squat', { sets: 1 }), timedStep('heel_raise_double', 30)],
  },
  {
    id: 'pre_run',
    position: 'standing',
    // Strength violet: this is activation, not stretching.
    accent: 'violet',
    titleKey: 'quick.preRun.title',
    cueKey: 'quick.preRun.cue',
    free: false,
    steps: [march, ankleRocks(8), splitFive, counted('pogo_hops')],
  },
  {
    id: 'pre_football',
    position: 'standing',
    accent: 'teal',
    titleKey: 'relief.how.pre_football',
    cueKey: 'relief.warmUp',
    free: false,
    steps: [march, ankleRocks(6), splitFive, sideHops, counted('star_reach'), counted('pogo_hops', { sets: 1 })],
  },
  {
    id: 'pre_tennis',
    position: 'standing',
    accent: 'blue',
    titleKey: 'relief.how.pre_tennis',
    cueKey: 'relief.warmUp',
    free: false,
    steps: [march, ankleRocks(6), counted('split_step'), sideHops, counted('star_reach')],
  },
  {
    id: 'strength',
    position: 'standing',
    accent: 'violet',
    titleKey: 'relief.how.strength',
    cueKey: 'relief.strengthCue',
    free: false,
    steps: [counted('heel_raise_step'), counted('big_toe_press'), counted('split_squat'), counted('tibialis_raise')],
  },
  {
    id: 'post_run',
    position: 'standing',
    // Mobility teal: three held stretches and nothing else.
    accent: 'teal',
    titleKey: 'quick.postRun.title',
    cueKey: 'quick.postRun.cue',
    free: false,
    steps: [
      timedStep('calf_stretch_straight', 60),
      timedStep('calf_stretch_bent', 60),
      timedStep('fascia_stretch', 60),
    ],
  },
  {
    id: 'at_work',
    position: 'standing',
    // Balance blue: standing control, done without anyone noticing.
    accent: 'blue',
    titleKey: 'quick.atWork.title',
    cueKey: 'quick.atWork.cue',
    free: false,
    steps: [timedStep('heel_raise_double', 45), timedStep('big_toe_press', 45), ankleRocks(8)],
  },
  {
    id: 'morning',
    position: 'in_bed',
    // Retest amber: sunrise, and this is the single highest-value instruction
    // in the whole programme.
    accent: 'amber',
    titleKey: 'quick.morning.title',
    cueKey: 'quick.morning.cue',
    // Free, and the paywall says so (`offer.freeLine`): the one routine that
    // helps most should never be behind the price.
    free: true,
    // Open to somebody looking around before any purchase too: Home and the
    // first session promise the free morning, and this is the same morning
    // in the Library, under the same name.
    fixedDosePerFoot: true,
    steps: [timedStep('fascia_stretch', 2 * 10 * (2 + 10 + 2))],
  },
];

const STARTER_WRITTEN: Omit<Protocol, 'minutes'> = {
  id: 'first_steps',
  position: 'in_bed',
  accent: 'amber',
  titleKey: 'story.firstSteps.title',
  cueKey: 'story.firstSteps.cue',
  free: true,
  steps: [
    timedStep('fascia_stretch', 40),
    timedStep('big_toe_lift', 40),
    timedStep('short_foot_seated', 40),
  ],
};

/** A protocol as it is offered: only the moves that have step photographs, so a
 * routine never names a move that would show nothing. */
function withPhotos(protocol: Omit<Protocol, 'minutes'>): Protocol {
  const available = protocol.steps.filter((step) => hasPhotos(step.exerciseId));
  const steps = protocol.id === 'strength' ? available.map((step, index) =>
    index === available.length - 1 ? step : { ...step, restAfter: 20, seconds: step.seconds + 20 },
  ) : available;
  return { ...protocol, everyone: openToEveryone(protocol.id), steps, minutes: Math.round(protocolSeconds({ steps }) / 60) };
}

/** The moves a routine is written with and cannot show, for the test that
 * holds the written routines to the photographed set. Empty when nothing is
 * being dropped. */
export const ROUTINE_STEPS_WITHOUT_PHOTOS: readonly string[] = [...WRITTEN, ...PERSONAL, STARTER_WRITTEN].flatMap((protocol) =>
  protocol.steps.filter((step) => !hasPhotos(step.exerciseId)).map((step) => `${protocol.id}:${step.exerciseId}`),
);

export const PROTOCOLS: readonly Protocol[] = WRITTEN.map(withPhotos);
export const ONBOARDING_STARTER: Protocol = withPhotos(STARTER_WRITTEN);
export const FIRST_STEPS: Protocol = {
  ...PROTOCOLS.find(protocol => protocol.id === 'morning')!,
  id: 'first_steps',
  titleKey: 'story.firstSteps.title',
  everyone: openToEveryone('first_steps'),
};

export const PROTOCOLS_BY_ID: Readonly<Record<ProtocolId, Protocol>> = Object.fromEntries(
  [...PROTOCOLS, ...PERSONAL.map(withPhotos), FIRST_STEPS].map((protocol) => [protocol.id, protocol]),
) as Record<ProtocolId, Protocol>;

export function protocolById(id: ProtocolId): Protocol {
  return PROTOCOLS_BY_ID[id];
}

export type MovementLimits = { achilles?: boolean; avoidImpact?: boolean; protectedFeet?: boolean };

export function adaptProtocol(protocol: Protocol, { achilles, avoidImpact, protectedFeet }: MovementLimits): Protocol {
  const steps = achilles && protocol.id === 'post_run'
    ? ACHILLES_RELIEF.map(id => timedStep(id, 60))
    : protocol.steps.flatMap(step => {
      if (achilles && step.exerciseId === 'heel_raise_step') step = { ...step, ...counted('heel_raise_plain') };
      if (protectedFeet && step.exerciseId === 'star_reach') return [];
      if ((avoidImpact || protectedFeet) && IMPACT_MOVES.has(step.exerciseId)) {
        return timedStep('heel_raise_double', Math.max(20, Math.round(step.seconds)));
      }
      if (protocol.id === 'strength' && step.dose) {
        const dose = strengthDose(step.exerciseId, step.dose);
        return { ...step, dose, seconds: doseSeconds(dose) + (step.restAfter ?? 0) };
      }
      return step;
    });
  return { ...protocol, steps, minutes: Math.round(protocolSeconds({ steps }) / 60) };
}

export function timedStep(exerciseId: string, seconds: number): ProtocolStep {
  const switchAtHalf = dosePerSide(exerciseId);
  const minimum = exerciseId === 'single_leg_hold' ? 35 : exerciseId === 'calf_stretch_straight' ? 36 : 0;
  return { exerciseId, seconds: Math.max(seconds, minimum * (switchAtHalf ? 2 : 1)), switchAtHalf };
}

export function protocolForSide(protocol: Protocol, side?: 'left' | 'right' | 'both' | null): Protocol {
  if (side !== 'left' && side !== 'right') return protocol;
  if (protocol.id !== 'flare' && protocol.id !== 'first_steps' && protocol.id !== 'morning') return protocol;
  const steps = protocol.steps.map(step => step.switchAtHalf
    ? { exerciseId: step.exerciseId, fixedSide: side, seconds: protocol.fixedDosePerFoot ? step.seconds / 2 : step.seconds }
    : step);
  return { ...protocol, steps, minutes: Math.round(protocolSeconds({ steps }) / 60) };
}

export function protocolSeconds(protocol: Pick<Protocol, 'steps'>): number {
  return protocol.steps.reduce((total, step) => total + step.seconds, 0);
}
