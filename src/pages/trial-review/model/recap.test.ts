import { describe, expect, test } from 'bun:test';

import type { PainEntry, SessionRecord } from '@/entities/program';
import type { Subscription } from '@/entities/purchase';
import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { chartPoints, currentTrial, recapOf, recapSummary } from './recap';

const at = (day: number, hour = 8) => new Date(2026, 11, day, hour).getTime();
const trial = { startedAt: at(1, 10), expiresAt: at(8, 10), productId: 'id', willRenew: true };
const held: Subscription = {
  kind: 'subscription', periodType: 'trial', period: 'monthly', productId: trial.productId,
  expiresAt: trial.expiresAt, willRenew: true, familyShared: false, store: 'app_store', managementUrl: null,
};
const now = at(6, 14);
const morning = (day: number, score: number): PainEntry => ({ at: at(day), score, question: 'firstSteps' });
const session: SessionRecord = {
  id: '1', date: '2026-12-03', startedAt: at(3), completedAt: at(3) + 180_000, minutes: 3, source: 'plan',
  exercises: [{ id: 'a', status: 'done' }], feedback: null, inSessionPain: null,
};
const recap = (entries: PainEntry[], records: SessionRecord[] = [], gentle = false) =>
  recapOf(trial, now, entries, records, gentle, (time) => new Date(time).getHours() < 12);

test('only recorded mornings appear in the summary, including a recorded pain score of zero', () => {
  for (const language of LANGUAGES) {
    const t = translatorFor(language);
    const sessions = t('pages.plan.sessionCount', { count: 3 });
    expect(recapSummary(t, 3, recap([]).readings.length)).toBe(sessions);
    expect(recapSummary(t, 3, recap([morning(2, 0)]).readings.length)).toBe(t('trialRecap.summary', {
      sessions, mornings: t('trialRecap.countMornings', { count: 1 }),
    }));
  }
});

describe('the acquired trial', () => {
  test('requires a current, matching subscription and an actual trial day', () => {
    expect(currentTrial(undefined, trial, 6, now)).toBeNull();
    expect(currentTrial(null, trial, 6, now)).toBeNull();
    expect(currentTrial(held, null, 6, now)).toBeNull();
    expect(currentTrial(held, trial, null, now)).toBeNull();
    expect(currentTrial({ ...held, periodType: 'normal' }, trial, 6, now)).toBeNull();
    expect(currentTrial({ ...held, productId: 'other' }, trial, 6, now)).toBeNull();
    expect(currentTrial({ ...held, expiresAt: now }, trial, 6, now)).toBeNull();
    expect(currentTrial(held, trial, 1, trial.startedAt - 1)).toBeNull();
    expect(currentTrial(held, trial, 1, trial.startedAt)?.day).toBe(1);
    expect(currentTrial(held, trial, 6, now)?.week).toBe(true);
    expect(currentTrial(held, trial, 8, trial.expiresAt)).toBeNull();
    expect(currentTrial(held, { ...trial, startedAt: at(4) }, 3, now)?.week).toBe(false);
  });

  test('family and auto-renewal changes never imply a charge to this person', () => {
    expect(currentTrial(held, trial, 6, now)?.renewal).toBe('on');
    expect(currentTrial({ ...held, familyShared: true }, trial, 6, now)?.renewal).toBe('family');
    expect(currentTrial({ ...held, willRenew: false }, trial, 6, now)?.renewal).toBe('off');
    expect(currentTrial(held, { ...trial, willRenew: false }, 6, now)?.renewal).toBe('unknown');
  });
});

describe('recorded activity only', () => {
  test('only first steps within the exact interval, including zero and a correction, one per local date', () => {
    const entries: PainEntry[] = [
      morning(1, 9), { at: 0, score: 7 }, morning(7, 9), morning(4, -1), morning(3, 11),
      { at: at(2), score: 5, question: 'day' }, { at: at(3), score: 4, kind: 'flare' },
      { at: at(3, 18), score: 4 }, { at: at(5, 18), score: 0, question: 'firstSteps' },
      { at: at(5), score: 2 }, { at: trial.startedAt, score: 3 },
    ];
    expect(recap(entries)).toEqual({
      readings: [{ at: trial.startedAt, score: 3 }, { at: at(5, 18), score: 0 }], sessions: 0, minutes: 0, pause: false,
    });
    expect(recapOf(trial, at(9), [{ at: trial.expiresAt, score: 8 }], [], false, () => true).readings).toEqual([]);
  });

  test('does not credit pre-trial, future, duplicate, skipped or test sessions as exercise time', () => {
    const records: SessionRecord[] = [
      session, session, { ...session, id: '2', source: 'library', minutes: 2 },
      { ...session, id: '3', completedAt: at(7) }, { ...session, id: '4', startedAt: at(1) },
      { ...session, id: '5', startedAt: at(1), completedAt: at(1, 9) }, { ...session, id: '6', source: 'test' },
      { ...session, id: '7', minutes: NaN }, { ...session, id: '8', exercises: [{ id: 'a', status: 'skipped' }] },
    ];
    expect(recap([], records)).toEqual({ sessions: 2, minutes: 5, readings: [], pause: false });
  });

  test('a gap is never connected, and a single score is not a trend', () => {
    expect(chartPoints([])).toEqual([]);
    expect(chartPoints([morning(2, 0)])).toEqual([{ x: 50, y: 100, connected: false }]);
    expect(chartPoints(recap([morning(6, 2), morning(3, 3), morning(2, 5)]).readings)).toEqual([
      { x: 0, y: 50, connected: false }, { x: 25, y: 70, connected: true }, { x: 100, y: 80, connected: false },
    ]);
  });
});

test('stop for a gentle day, high scores, a recent rise or an upward trend across real dates', () => {
  expect(recap([], [], true).pause).toBe(true);
  expect(recap([morning(6, 5)]).pause).toBe(false);
  expect(recap([morning(6, 6)]).pause).toBe(true);
  expect(recap([{ ...morning(6, 8), kind: 'flare' }]).pause).toBe(true);
  expect(recap([], [{ ...session, inSessionPain: 6 }]).pause).toBe(true);
  expect(recap([morning(2, 5), morning(4, 2), morning(6, 3)]).pause).toBe(true);
  expect(recap([morning(2, 1), morning(5, 4), morning(6, 3)]).pause).toBe(true);
  expect(recap([3, 1, 2, 3, 3].map((score, i) => morning(i + 2, score))).pause).toBe(true);
  expect(recap([morning(2, 5), morning(4, 3), morning(6, 3)]).pause).toBe(false);
});
