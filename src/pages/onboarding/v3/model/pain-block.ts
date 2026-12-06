/**
 * The rules of the pain block's screens (welcome to tried): which words the
 * mascot answers with, which pose the morning number wears, when the safety
 * sheet opens. Pure, with no React Native import, so the rules that can be
 * wrong are tested (`pain-block.test.ts`).
 */
import { whereKey, type LegZone, type PainArea } from '@/entities/leg-zone/model/leg-zones';
import type { Key } from '@/shared/lib/i18n';

import { painAreasFor } from '../../model/pain-areas';
import { painBandOf, safetyPlan, type PainBand } from '../../model/journey';
import type { V3Answers } from './steps';

/** The nine places on the drawing, in the order their chips are read: the
 * zones a pain answer is made of (`ankle` and `tibia` as the leg map names them). */
export const PAIN_SPOTS: readonly LegZone[] = ['heel', 'arch', 'ball', 'toes', 'dorsum', 'ankle', 'achilles', 'calf', 'tibia'];

const REPLY_KEYS: Readonly<Record<PainArea, Key>> = {
  heel: 'v3.pain.replyHeel',
  foot: 'v3.pain.replyFoot',
  achilles: 'v3.pain.replyAchilles',
  calf: 'v3.pain.replyCalf',
  shin: 'v3.pain.replyShin',
};

/** The complaint she named first (the reply and every later sentence use it). */
export function firstAreaOf(pain: unknown): PainArea | null {
  const [area] = painAreasFor(pain);
  return area == null || area === 'none' ? null : (area as PainArea);
}

/** What the mascot says to a pain answer: by the first place, or to "nothing". */
export function painReplyKey(pain: unknown): Key | null {
  if (Array.isArray(pain) && pain.includes('none')) return 'v3.pain.replyNone';
  const area = firstAreaOf(pain);
  return area == null ? null : REPLY_KEYS[area];
}

/** "Which foot?" for a foot or a heel, "Which leg?" above the ankle. */
export function sideAskKey(pain: unknown): Key {
  const area = firstAreaOf(pain);
  return area === 'achilles' || area === 'calf' || area === 'shin' ? 'v3.side.askLeg' : 'v3.side.askFoot';
}

/** "Left heel": one catalogue string per place and side, never two words joined. */
export function placeKey(answers: V3Answers, side?: string): Key | null {
  const chosen = side ?? (Array.isArray(answers.side) ? answers.side[0] : answers.side);
  return whereKey(firstAreaOf(answers.pain), chosen);
}

export type MorningRig = 'handsUp' | 'idle' | 'pain' | 'sad';

export type MorningPose = {
  rig: MorningRig;
  state: 'happy' | 'idle' | 'sad';
  ache?: boolean;
  /** How hard it is felt, 0 to 1: 0.4 at 7 rising to 1 at 10. */
  intensity?: number;
};

/** How the mascot wears the number: the band of the scale decides (spec C04). */
export function morningPose(score: number): MorningPose {
  const band = painBandOf(score);
  if (band === 'zero') return { rig: 'handsUp', state: 'happy' };
  if (band === 'mild') return { rig: 'idle', state: 'idle' };
  if (band === 'middle') return { rig: 'pain', state: 'idle', ache: true };
  return { rig: 'sad', state: 'sad', intensity: 0.4 + (0.6 * (Math.min(score, 10) - 7)) / 3 };
}

const MORNING_LINES: Readonly<Record<PainBand, Key>> = {
  zero: 'v3.morning.zero',
  mild: 'v3.morning.mild',
  middle: 'v3.morning.middle',
  hard: 'v3.morning.hard',
};

export const morningLineKey = (score: number): Key => MORNING_LINES[painBandOf(score)];

/** The first date a change can be compared on: the first tests are on
 * programme day 5, the first that can show a change a fortnight after. */
export const FIRST_RETEST_DAYS = 4 + 14;

export function retestDate(from: Date): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + FIRST_RETEST_DAYS);
  return date;
}

const DURATION_REPLIES: Readonly<Record<string, Key>> = {
  weeks: 'v3.duration.replyWeeks',
  months: 'v3.duration.replyMonths',
  year: 'v3.duration.replyYear',
  longer: 'v3.duration.replyLonger',
};

export const durationReplyKey = (value: string): Key | null => DURATION_REPLIES[value] ?? null;

/** What the safety screen does on Continue: say a line, or open the sheet with
 * the doctor's advice or the seated start. Nobody is turned away. */
export type SafetyOutcome = { kind: 'sheet'; sheet: 'doctor' | 'seated' } | { kind: 'reply'; line: Key };

export function safetyOutcome(picked: readonly string[]): SafetyOutcome {
  const plan = safetyPlan({ safety: [...picked] });
  if (plan.doctor) return { kind: 'sheet', sheet: 'doctor' };
  if (plan.seated) return { kind: 'sheet', sheet: 'seated' };
  return { kind: 'reply', line: plan.numb ? 'v3.safety.replyNumb' : 'v3.safety.replyNone' };
}
