/**
 * What is on her plan card, from her answers (spec B1, D7). Pure, and tested.
 *
 * The card is the one object that grows through the flow: born on
 * `starting-point` with where it hurts and this morning's number and the
 * first stamp, header-only on `reward` with three, filled with five rows
 * while `building` ticks them in, and complete on `plan-reveal` with the
 * fourth stamp. Every row is her own answer in a catalogue sentence, never a
 * generic checklist. `ui/use-plan-card` turns this into the props of
 * `V3PlanCard` for a screen.
 */
import { whereKey } from '@/entities/leg-zone/model/leg-zones';
import { leadGoal } from '@/entities/profile/model/story';
import type { Translate } from '@/shared/lib/i18n';

import { morningPainOf, safetyPlan } from '../../model/journey';
import { daysPerWeekOf, sessionMinutesOf } from '../../model/intake';
import { painAreasFor } from '../../model/pain-areas';

import { listOf } from './flow';
import { outcomeOf, wakeGiven } from './outcome';
import { hurts, type V3Answers } from './steps';

/** Where the card is: how far it has grown. */
export type V3CardStage =
  /** `starting-point`: born, two rows, stamp 1 landing. */
  | 'start'
  /** `reward`: the header alone, three stamps (the third landing). */
  | 'chapters'
  /** `building`: five rows, ticking in, three stamps. */
  | 'building'
  /** `plan-reveal`: complete, five rows, four stamps (the fourth landing). */
  | 'reveal';

/** The stamps earned at each stage, of `V3_STAMP_TOTAL`. */
export const V3_CARD_STAMPS: Readonly<Record<V3CardStage, number>> = { start: 1, chapters: 3, building: 3, reveal: 4 };
export const V3_STAMP_TOTAL = 4;

export type V3CardRowKey = 'where' | 'firstSteps' | 'start' | 'toward' | 'rhythm' | 'morning';

export type V3CardRow = { key: V3CardRowKey; label: string; value: string };

export type V3CardContext = {
  t: Translate;
  /** Minutes past midnight as the phone writes a time (`wakeLabel`). */
  time: (minutes: number) => string;
};

/** The wheel opens on this, and a plan with no wake answer says it. */
export const WAKE_DEFAULT_MINUTES = 7 * 60;

/** `Your plan`, or `Ana's plan` once she has given a name. */
export function planCardTitle(answers: V3Answers, t: Translate): string {
  const name = typeof answers.name === 'string' ? answers.name.trim() : '';
  return name === '' ? t('v3.card.title') : t('v3.card.titleNamed', { name });
}

/** The first complaint and the side as one name (`Left heel`), or no pain. */
export function placeOf(answers: V3Answers, t: Translate): string {
  if (!hurts(answers)) return t('v3.card.noPain');
  const key = whereKey(painAreasFor(answers.pain)[0], listOf(answers.side)[0]);
  return key != null ? t(key) : t('v3.card.noPain');
}

const DAYS_KEYS = { 3: 'onboarding.days.days3', 5: 'onboarding.days.days5', 7: 'onboarding.days.days7' } as const;
const MINUTES_KEYS = { 3: 'onboarding.minutes.min3', 5: 'onboarding.minutes.min5', 10: 'onboarding.minutes.min10' } as const;

/** `5 days · 5 minutes`, joined by one catalogue pattern so a language may reorder. */
export function rhythmOf(answers: V3Answers, t: Translate): string {
  const days = daysPerWeekOf(answers) ?? 5;
  const minutes = sessionMinutesOf(answers) ?? 5;
  return t('v3.card.rhythmValue', { days: t(DAYS_KEYS[days]), minutes: t(MINUTES_KEYS[minutes]) });
}

/** How week one starts: seated after a safety flag, gentle for a new runner or a pain of weeks, else standard. */
export function weekOneOf(answers: V3Answers, t: Translate): string {
  const { plan } = outcomeOf(answers);
  if (plan.progressionOffset >= 0) return t('v3.card.startStandard');
  return safetyPlan(answers).seated ? t('v3.card.startSeated') : t('v3.card.startGentle');
}

const GOAL_KEYS = {
  mornings: 'story.goals.mornings',
  walk: 'story.goals.walk',
  shift: 'story.goals.shift',
  runs: 'story.goals.runs',
  shoes: 'story.goals.shoes',
  evenings: 'story.goals.evenings',
} as const;

/** The label of her lead goal, as she read it on the goals screen. */
export function towardOf(answers: V3Answers, t: Translate): string {
  const goal = leadGoal(listOf(answers.goals));
  return t(GOAL_KEYS[goal as keyof typeof GOAL_KEYS] ?? GOAL_KEYS.walk);
}

/** The rows of the card at a stage, in order. `chapters` has none. */
export function planCardRows(answers: V3Answers, stage: V3CardStage, { t, time }: V3CardContext): V3CardRow[] {
  const where: V3CardRow = { key: 'where', label: t('v3.card.where'), value: placeOf(answers, t) };
  if (stage === 'chapters') return [];
  if (stage === 'start') {
    if (!hurts(answers)) return [where];
    const score = morningPainOf(answers) ?? 5;
    return [where, { key: 'firstSteps', label: t('v3.card.firstSteps'), value: t('v3.card.firstStepsValue', { score }) }];
  }
  return [
    where,
    { key: 'start', label: t('v3.card.start'), value: weekOneOf(answers, t) },
    { key: 'toward', label: t('v3.card.toward'), value: towardOf(answers, t) },
    { key: 'rhythm', label: t('v3.card.rhythm'), value: rhythmOf(answers, t) },
    {
      key: 'morning',
      label: t('v3.card.morning'),
      value: t('v3.card.morningValue', { time: time(wakeGiven(answers) ?? WAKE_DEFAULT_MINUTES) }),
    },
  ];
}

export type V3PlanCardView = {
  title: string;
  /** `Stamp 3 of 4`, under the title, on `chapters` only. */
  subtitle?: string;
  earned: number;
  rows: V3CardRow[];
};

export function planCardView(answers: V3Answers, stage: V3CardStage, ctx: V3CardContext): V3PlanCardView {
  const earned = V3_CARD_STAMPS[stage];
  return {
    title: planCardTitle(answers, ctx.t),
    subtitle: stage === 'chapters' ? ctx.t('v3.stamp.count', { count: earned, total: V3_STAMP_TOTAL }) : undefined,
    earned,
    rows: planCardRows(answers, stage, ctx),
  };
}
