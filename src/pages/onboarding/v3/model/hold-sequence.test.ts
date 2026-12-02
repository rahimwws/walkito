import { describe, expect, test } from 'bun:test';

import { HOLDS, PHASES, TOTAL_MS, announcesAt, moveAnswer, moveAt, moveOutcome, resumeFrom, ringAt } from './hold-sequence';

describe('the first move\'s clock', () => {
  test('hold 10 s, rest 5 s, hold 10 s, rest 5 s, hold 10 s: forty seconds', () => {
    expect(PHASES.map((phase) => [phase.kind, phase.n, phase.start, phase.end])).toEqual([
      ['hold', 1, 0, 10000],
      ['rest', 1, 10000, 15000],
      ['hold', 2, 15000, 25000],
      ['rest', 2, 25000, 30000],
      ['hold', 3, 30000, 40000],
    ]);
    expect(TOTAL_MS).toBe(40000);
    expect(HOLDS).toBe(3);
  });

  test('a hold counts its seconds down from 10 and empties the ring', () => {
    expect(moveAt(0)).toMatchObject({ phase: 'hold', n: 1, secondsLeft: 10, ring: 1, holdsDone: 0, done: false });
    expect(moveAt(3000)).toMatchObject({ secondsLeft: 7, ring: 0.7 });
    expect(moveAt(9999)).toMatchObject({ secondsLeft: 1 });
  });

  test('a rest refills the ring in its five seconds, and the finished hold is counted', () => {
    expect(moveAt(10000)).toMatchObject({ phase: 'rest', n: 1, secondsLeft: 5, ring: 0, holdsDone: 1 });
    expect(moveAt(12500).ring).toBeCloseTo(0.5);
    expect(moveAt(14999).secondsLeft).toBe(1);
  });

  test('the second and third hold follow, and the end is done', () => {
    expect(moveAt(15000)).toMatchObject({ phase: 'hold', n: 2, holdsDone: 1 });
    expect(moveAt(30000)).toMatchObject({ phase: 'hold', n: 3, holdsDone: 2 });
    expect(moveAt(40000)).toMatchObject({ done: true, holdsDone: 3 });
    expect(moveAt(99999).done).toBe(true);
  });

  test('the ring on the UI thread is the same arc as the state\'s', () => {
    for (let ms = 0; ms < TOTAL_MS; ms += 250) expect(ringAt(ms)).toBeCloseTo(moveAt(ms).ring, 9);
    expect(ringAt(TOTAL_MS)).toBe(0);
    expect(ringAt(-3)).toBe(1);
  });

  test('a clock that is negative or not a number is the start', () => {
    expect(moveAt(-5).secondsLeft).toBe(10);
    expect(moveAt(Number.NaN).secondsLeft).toBe(10);
  });

  test('coming back from the background resumes the current phase from its start', () => {
    expect(resumeFrom(4200)).toBe(0);
    expect(resumeFrom(12000)).toBe(10000);
    expect(resumeFrom(31000)).toBe(30000);
    expect(resumeFrom(40000)).toBe(40000);
  });

  test('a screen reader is told the time at 10, 5, 3, 2 and 1', () => {
    expect([10, 9, 8, 7, 6, 5, 4, 3, 2, 1].filter(announcesAt)).toEqual([10, 5, 3, 2, 1]);
  });

  test('the outcome: all three holds, some and ended, or none', () => {
    expect(moveOutcome(3, false)).toBe('done');
    expect(moveOutcome(3, true)).toBe('done');
    expect(moveOutcome(2, true)).toBe('ended_early');
    expect(moveOutcome(1, true)).toBe('ended_early');
    expect(moveOutcome(0, true)).toBe('skipped');
    expect(moveOutcome(0, false)).toBe('skipped');
  });

  test('she moved when at least one hold was finished', () => {
    expect(moveAnswer('done')).toBe('done');
    expect(moveAnswer('ended_early')).toBe('done');
    expect(moveAnswer('skipped')).toBe('skipped');
  });
});
