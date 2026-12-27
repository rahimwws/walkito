import { expect, test } from 'bun:test';

import { doseSeconds, exerciseById, libraryDose, playableMove } from '@/entities/program';
import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { trialMessage } from './copy';
import { PLAN_KIND, inReliefWindow, reliefTrialPush as selectPush, reminderTarget as targetFor, windowIds } from './relief-reminders';
import type { TrialPush, TrialReason } from './trial-week';

const offers = ['offer-winback', 'next-day', 'trial-ending', 'program-expiry', 'referral-redeemed', 'dev-preview'];
const trial = { kind: PLAN_KIND, notification: 'trial' };
const done = { sessions: 2, minutes: 7 };
const reliefTrialPush = (candidate: TrialPush) => selectPush(candidate, playableMove);
const reminderTarget = (data: Record<string, unknown>) => targetFor(data, playableMove);

function push(reason: TrialReason, newMoveId?: string): TrialPush {
  return {
    dayNumber: 4, dayIndex: 3, dateKey: '2026-12-20', at: 465, reason,
    facts: {
      dayNumber: 4, dateKey: '2026-12-20', type: 'session', minutes: 99,
      moveName: 'Other', newMove: null, newMoveId, checkInDays: null,
    },
  };
}

test('only non-plan ladder messages survive, including the one win-back that mentions no day or plan', () => {
  for (const kind of ['block', 'load', 'plan', 'session', 'retest', 'streak'] as const) {
    expect(inReliefWindow(kind, 0)).toBe(false);
  }
  for (const kind of ['gait', 'checkin', 'flare'] as const) expect(inReliefWindow(kind, 0)).toBe(true);
  for (const away of [3, 10, 30]) expect(inReliefWindow('winback', away)).toBe(away === 30);
});

test('first-week messages drop numbered plan days, rest days and Foot Check invitations, not the whole week', () => {
  for (const reason of ['ready', 'rest', 'check', 'checkToday', 'weekIn'] as const) {
    expect(reliefTrialPush(push(reason))).toBeNull();
  }
  for (const reason of ['note', 'score', 'progress', 'plain'] as const) {
    expect(reliefTrialPush(push(reason))).toEqual(push(reason));
  }
  for (const language of LANGUAGES) {
    const t = translatorFor(language);
    expect(trialMessage(push('plain'), done, '', language)).toEqual({
      title: t('notifications.dayOneStill'), body: t('notifications.trialPlainBody'),
    });
  }
});

test('new exercise has its own dose rather than the whole plan, and only a playable ID can open a sheet', () => {
  for (const exerciseId of ['ankle_rocks', 'heel_raise_plain', 'pogo_hops']) {
    const exercise = exerciseById(exerciseId);
    const picked = reliefTrialPush(push('new', exerciseId))!;
    const minutes = Math.max(1, Math.round(doseSeconds(libraryDose(exercise)!) / 60));
    expect(picked.facts).toMatchObject({ newMove: exercise.title, newMoveId: exerciseId, minutes });
    expect(trialMessage(picked, done, '', 'en').body).toBe(translatorFor('en')('notifications.trialNewBody', { count: minutes }));
    expect(reminderTarget({ ...trial, reason: 'new', exerciseId })).toEqual({ exerciseId });
  }
  for (const exerciseId of ['barefoot_home', 'unknown', 'constructor', undefined]) {
    expect(reliefTrialPush(push('new', exerciseId))).toBeNull();
    expect(reminderTarget({ ...trial, reason: 'new', exerciseId })).toBe('open');
  }
});

test('tap targets match the reminder and never intercept offers or the trial ending', () => {
  expect(reminderTarget({ kind: 'first-step' })).toBe('first_steps_reminder');
  expect(reminderTarget({ ...trial, reason: 'score' })).toBe('first_steps_reminder');
  expect(reminderTarget({ ...trial, open: 'morning-score' })).toBe('first_steps_reminder');
  expect(reminderTarget({ ...trial, reason: 'progress' })).toBe('progress');
  expect(reminderTarget({ kind: 'steps-check' })).toBe('hurts');
  expect(reminderTarget({ kind: 'on-feet-check' })).toBe('at_work');
  expect(reminderTarget({ kind: PLAN_KIND, notification: 'flare' })).toBe('flare');
  for (const kind of offers) expect(reminderTarget({ kind, open: 'morning-score' })).toBeNull();
});

test('cleanup reconciles stale and untracked slots without touching other scheduled messages', () => {
  const request = (identifier: string, kind?: string) => ({ identifier, content: { data: { kind } } });
  const keep = [...offers, 'first-step', 'day-one-1', 'steps-check', 'on-feet-check'];
  const ids = windowIds(['plan-2026-12-01', 'plan-2026-12-02', ...keep], [
    request('plan-2026-12-01', PLAN_KIND), request('legacy-slot', PLAN_KIND),
    request('plan-2026-12-03-followup'), ...keep.map((kind) => request(kind, kind)),
  ]);
  expect(ids.sort()).toEqual(['legacy-slot', 'plan-2026-12-01', 'plan-2026-12-02', 'plan-2026-12-03-followup']);
});
