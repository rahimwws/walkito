import type { AccentName } from '@/shared/config';
import { hasPhotos } from '@/shared/config/photos';
import type { Key } from '@/shared/lib/i18n';

/**
 * The five short protocols, runnable any day, outside the programme.
 *
 * The app is useful on scheduled days. Pain is not on the schedule, so the one
 * question a user has most often — "what do I do right now?" — had no answer
 * between sessions. These are that answer.
 *
 * Everything here is assembled from what already exists: every exercise is in
 * the catalogue, every one has step photographs, every colour is a token
 * already used for a day type. Nothing was recorded, drawn or invented for
 * this, which is what keeps five new entry points from becoming five new
 * things to maintain.
 *
 * Protocols are extra. They do not complete the day's session and do not
 * advance the plan — see `PROTOCOLS_ADVANCE_PROGRAM` for why that is written
 * down rather than merely true.
 */

export type ProtocolId = 'flare' | 'pre_run' | 'post_run' | 'at_work' | 'morning' | 'first_steps';

/** Where the user will be standing, sitting or lying while they run it. */
export type ProtocolPosition = 'seated' | 'standing' | 'in_bed';

export type ProtocolStep = {
  /** Catalogue id. The photographs and the cue are looked up from it, so a
   * protocol cannot name a move the catalogue has no photographs of. */
  readonly exerciseId: string;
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
};

export type Protocol = {
  readonly id: ProtocolId;
  /** What the card claims. Not derived from the steps — see `morning`. */
  readonly minutes: number;
  readonly position: ProtocolPosition;
  /** An existing accent, matched to the day type that means the same thing. */
  readonly accent: AccentName;
  readonly titleKey: Key;
  /** The one line shown in the player. Sets the intent before the first move. */
  readonly cueKey: Key;
  readonly steps: readonly ProtocolStep[];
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

const WRITTEN: readonly Protocol[] = [
  {
    id: 'flare',
    minutes: 3,
    position: 'seated',
    // The same red the leg map marks a painful zone with. It means the same
    // thing here, which is the only reason to reuse it.
    accent: 'red',
    titleKey: 'quick.flare.title',
    cueKey: 'quick.flare.cue',
    free: true,
    steps: [
      { exerciseId: 'foot_roll', seconds: 60 },
      { exerciseId: 'fascia_stretch', seconds: 60 },
      { exerciseId: 'big_toe_lift', seconds: 60 },
    ],
  },
  {
    id: 'pre_run',
    minutes: 2,
    position: 'standing',
    // Strength violet: this is activation, not stretching.
    accent: 'violet',
    titleKey: 'quick.preRun.title',
    cueKey: 'quick.preRun.cue',
    free: false,
    steps: [
      { exerciseId: 'ankle_rocks', seconds: 45 },
      { exerciseId: 'short_foot_double', seconds: 30 },
      { exerciseId: 'single_leg_hold', seconds: 45, switchAtHalf: true },
    ],
  },
  {
    id: 'post_run',
    minutes: 3,
    position: 'standing',
    // Mobility teal: three held stretches and nothing else.
    accent: 'teal',
    titleKey: 'quick.postRun.title',
    cueKey: 'quick.postRun.cue',
    free: false,
    steps: [
      { exerciseId: 'calf_stretch_straight', seconds: 60 },
      { exerciseId: 'calf_stretch_bent', seconds: 60 },
      { exerciseId: 'fascia_stretch', seconds: 60 },
    ],
  },
  {
    id: 'at_work',
    minutes: 2,
    position: 'standing',
    // Balance blue: standing control, done without anyone noticing.
    accent: 'blue',
    titleKey: 'quick.atWork.title',
    cueKey: 'quick.atWork.cue',
    free: false,
    steps: [
      { exerciseId: 'ankle_rocks', seconds: 45 },
      { exerciseId: 'single_leg_hold', seconds: 45, switchAtHalf: true },
      { exerciseId: 'short_foot_double', seconds: 30 },
    ],
  },
  {
    id: 'morning',
    // The version that works is ten ten-second holds per foot, the dose the
    // stretch is studied at and the one `exercises.morningStretch.copy` and the
    // cue say. It ran as one minute per foot, which is six holds' worth, while
    // the copy said ten. A hundred seconds a foot, with the cue counting the
    // holds, is the studied dose; the card says three, 3:20 rounded as every
    // card is.
    minutes: 3,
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
    everyone: true,
    steps: [{ exerciseId: 'fascia_stretch', seconds: 200, switchAtHalf: true }],
  },
];

/**
 * The first-step routine: two minutes on the edge of the bed, before the
 * first step of the day, at the time she gets up (the onboarding asks it).
 * The plantar fascia stretch, the big toe lift and the seated short foot:
 * all seated, nothing to hold, each with its clip and still, and the same
 * three the web funnel shows. Forty seconds each, two minutes on the card.
 *
 * Not in the Library's list (`PROTOCOLS`): it is opened from Home, the
 * morning notification, or on her first open that morning. It is free to
 * everybody, bought or not: the first session promises this morning, and the
 * plan's sessions are what a subscription adds.
 */
const FIRST_STEPS_WRITTEN: Protocol = {
  id: 'first_steps',
  minutes: 2,
  position: 'in_bed',
  accent: 'amber',
  titleKey: 'story.firstSteps.title',
  cueKey: 'story.firstSteps.cue',
  free: true,
  everyone: true,
  steps: [
    { exerciseId: 'fascia_stretch', seconds: 40 },
    { exerciseId: 'big_toe_lift', seconds: 40 },
    { exerciseId: 'short_foot_seated', seconds: 40 },
  ],
};

/** A protocol as it is offered: only the moves that have step photographs, so a
 * routine never names a move that would show nothing. */
function withPhotos(protocol: Protocol): Protocol {
  return { ...protocol, steps: protocol.steps.filter((step) => hasPhotos(step.exerciseId)) };
}

/** The moves a routine is written with and cannot show, for the test that
 * holds the written routines to the photographed set. Empty when nothing is
 * being dropped. */
export const ROUTINE_STEPS_WITHOUT_PHOTOS: readonly string[] = [...WRITTEN, FIRST_STEPS_WRITTEN].flatMap((protocol) =>
  protocol.steps.filter((step) => !hasPhotos(step.exerciseId)).map((step) => `${protocol.id}:${step.exerciseId}`),
);

export const PROTOCOLS: readonly Protocol[] = WRITTEN.map(withPhotos);
export const FIRST_STEPS: Protocol = withPhotos(FIRST_STEPS_WRITTEN);

export const PROTOCOLS_BY_ID: Readonly<Record<ProtocolId, Protocol>> = Object.fromEntries(
  [...PROTOCOLS, FIRST_STEPS].map((protocol) => [protocol.id, protocol]),
) as Record<ProtocolId, Protocol>;

export function protocolById(id: ProtocolId): Protocol {
  return PROTOCOLS_BY_ID[id];
}

/** How long a protocol actually runs, from its steps. Distinct from `minutes`,
 * which is what the card claims — see `morning`. */
export function protocolSeconds(protocol: Protocol): number {
  return protocol.steps.reduce((total, step) => total + step.seconds, 0);
}
