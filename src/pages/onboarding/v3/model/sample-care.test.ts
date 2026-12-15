import { describe, expect, test } from 'bun:test';

import { TOTAL_MS } from './hold-sequence';
import { sampleExit, sampleResult } from './sample-care';

describe('the guided preview', () => {
  test('a skip is not a start; only the full forty seconds is a completion', () => {
    expect(sampleExit('skip', 0)).toEqual({ patch: { firstMove: 'skipped' }, event: { outcome: 'skipped', holds: 0 } });
    expect(sampleExit('elapsed', TOTAL_MS - 1).event).toEqual({ outcome: 'ended_early', holds: 2 });
    expect(sampleExit('elapsed', TOTAL_MS)).toEqual({ patch: { firstMove: 'done' }, event: { outcome: 'done', holds: 3 } });
  });

  test('the two stop paths differ only on the phone, even during a rest or at the finish boundary', () => {
    for (const [elapsed, holds] of [[0, 0], [9_999, 0], [10_000, 1], [27_000, 2], [TOTAL_MS, 3]]) {
      const stopped = sampleExit('pain', elapsed);
      const tried = sampleExit('stop', elapsed);
      expect(stopped.patch).toEqual({ firstMove: 'stopped', motionStopped: 'yes' });
      expect(tried.patch).toEqual({ firstMove: 'tried' });
      expect(stopped.event).toEqual({ outcome: 'ended_early', holds });
      expect(tried.event).toEqual(stopped.event);
    }
  });

  test('restored or edited answers cannot invent a success or override a safety stop', () => {
    expect(sampleResult({})).toBe('skipped');
    expect(sampleResult({ firstMove: 'skipped' })).toBe('skipped');
    expect(sampleResult({ firstMove: ['tried'] })).toBe('tried');
    expect(sampleResult({ firstMove: 'done', morningPain: '5', safety: ['none'] })).toBe('done');
    expect(sampleResult({ firstMove: 'done', 'hands-on': ['later'] })).toBe('skipped');
    expect(sampleResult({ firstMove: 'stopped' })).toBe('stopped');
    expect(sampleResult({ firstMove: 'done', motionStopped: 'yes' })).toBe('stopped');
    expect(sampleResult({ firstMove: 'done', morningPain: '6' })).toBe('stopped');
    expect(sampleResult({ firstMove: 'done', safety: ['numb'] })).toBe('stopped');
  });
});
