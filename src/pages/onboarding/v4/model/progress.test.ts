import { afterEach, expect, test } from 'bun:test';
import { urgentStop } from '@/entities/relief/safety';
import { kv } from '@/shared/lib/storage';
import { example, preview } from './dev';
import { back, edit, forward, start, type Place } from './flow';
import { legacyOutcome } from './outcome';
import { personOf } from './person';
import { progressKey, resume } from './progress';

afterEach(() => {
  kv.remove(progressKey);
});

test('restores only a contiguous real path, including unfinished edits', () => {
  const plan = example('runner');
  const earlier = back(back(plan));
  kv.set(progressKey, JSON.stringify(earlier));
  expect(resume()).toEqual(earlier);
  const where = edit(forward(edit(start(), { value: 'pain' })) as Place, {
    value: ['heel', 'toes'],
    side: 'right',
  });
  kv.set(progressKey, JSON.stringify(where));
  expect(resume()).toEqual(where);
  kv.set(progressKey, JSON.stringify({ ...plan, trail: [plan.trail[0], plan.trail.at(-1)], index: 1 }));
  expect(resume()).toBeNull();
  kv.set(progressKey, JSON.stringify({ step: 'plan-reveal', answers: {} }));
  expect(resume()).toBeNull();
});

test('both consent switches are independent, including offers-only and no permission request', () => {
  const p = preview('x?person=runner&onboardingStep=push')!;
  expect(personOf(edit(p, { value: 'no' }))).toMatchObject({ reminders: false, offers: false });
  expect(personOf(edit(p, { value: 'offers' }))).toMatchObject({ reminders: false, offers: true });
  expect(personOf(edit(p, { value: 'reminders' }))).toMatchObject({ reminders: true, offers: false });
  expect(personOf(edit(p, { value: 'both' }))).toMatchObject({ reminders: true, offers: true });
});

test('the legacy intake and first check-in preserve a real zero, side, zones and a seated start', () => {
  const p = personOf(example('woman40'));
  const out = legacyOutcome({ ...p, firstPain: 0, side: 'left', safety: ['numb'], felt: 'worse' });
  expect(out.intake).toMatchObject({ side: 'left', safety: ['numb'], morningPain: 0 });
  expect(out.morning).toEqual({ score: 0, zones: ['heel'] });
  expect(out.settings).toMatchObject({ seatedStart: true, protectFeet: true });
  expect(out.wake).toBe(420);
  expect(legacyOutcome(personOf(example('runner'))).morning).toBeNull();
});

test('legacy safety gates keep the v4 stop until explicit doctor clearance', () => {
  const safety = preview('x?person=woman40&onboardingStep=safety')!;
  for (const flag of ['calf', 'pop', 'diabetes', 'fall']) {
    const doctor = forward(edit(safety, { value: [flag] })) as Place;
    const held = legacyOutcome(personOf(edit(doctor, { value: 'ok' })));
    const cleared = legacyOutcome(personOf(edit(doctor, { value: 'cleared' })));
    expect(urgentStop(held.intake)).toBeTrue();
    expect(urgentStop(cleared.intake)).toBeFalse();
  }
});

test('a modified timetable preserves Sunday and midnight, or varies without an invented time', () => {
  const p = preview('x?person=runner&onboardingStep=t_run')!;
  const set = edit(p, { value: 'set', slot: { days: [0, 4], minutes: 0 } });
  expect(personOf(set).sportAt).toEqual({ days: [0, 4], minutes: 0 });
  expect(personOf(edit(set, { value: 'varies' })).sportAt).toBe('varies');
});
