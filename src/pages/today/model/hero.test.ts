import { describe, expect, test } from 'bun:test';

import { heroOf, type HeroFacts } from './hero';

const base: HeroFacts = { entitled: false, sessionCount: 0, resumable: false, planOff: false, firstStepsToday: false, sessionToday: false };

describe('heroOf', () => {
  test('a first run offers the two free minutes, on a rest day too', () => {
    expect(heroOf(base)).toBe('day1');
    expect(heroOf({ ...base, planOff: true })).toBe('day1');
    expect(heroOf({ ...base, entitled: true, planOff: true })).toBe('day1');
  });
  test('a half-done first session is continued', () => {
    expect(heroOf({ ...base, resumable: true })).toBe('resume');
  });
  test('a completed first-steps routine does not immediately lead back into the same stretch', () => {
    expect(heroOf({ ...base, firstStepsToday: true, sessionToday: true })).toBe('done');
  });
  test('passing Day 1 does not hide tomorrow’s free morning or displace a saved session', () => {
    const morning = { ...base, afterFirstDay: true };
    expect(heroOf(morning)).toBe('firstSteps');
    expect(heroOf({ ...morning, resumable: true })).toBe('resume');
    expect(heroOf({ ...morning, firstStepsToday: true })).toBe('done');
    expect(heroOf({ ...morning, entitled: true })).toBe('day1');
  });
  test('after the first session somebody who has not bought gets the free morning routine, never the locked plan', () => {
    expect(heroOf({ ...base, sessionCount: 1 })).toBe('firstSteps');
    expect(heroOf({ ...base, sessionCount: 3, firstStepsToday: true })).toBe('done');
  });
  test('somebody who has not bought and did a session today is done for today, not offered a second', () => {
    expect(heroOf({ ...base, sessionCount: 1, sessionToday: true })).toBe('done');
    expect(heroOf({ ...base, sessionCount: 2, sessionToday: false })).toBe('firstSteps');
  });
  test('a subscriber gets today\'s plan session, then the free routine on a rest or finished day', () => {
    expect(heroOf({ ...base, entitled: true, sessionCount: 2 })).toBe('plan');
    expect(heroOf({ ...base, entitled: true, sessionCount: 2, planOff: true })).toBe('firstSteps');
    expect(heroOf({ ...base, entitled: true, sessionCount: 2, planOff: true, firstStepsToday: true })).toBe('done');
  });
});
