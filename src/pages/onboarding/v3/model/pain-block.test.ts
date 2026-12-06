import { describe, expect, test } from 'bun:test';

import { PAIN_SPOTS, durationReplyKey, firstAreaOf, morningLineKey, morningPose, painReplyKey, placeKey, retestDate, safetyOutcome, sideAskKey } from './pain-block';

describe('the pain reply', () => {
  test('is the first place she touched', () => {
    expect(painReplyKey(['heel', 'calf'])).toBe('v3.pain.replyHeel');
    expect(painReplyKey(['calf', 'heel'])).toBe('v3.pain.replyCalf');
    expect(painReplyKey(['arch'])).toBe('v3.pain.replyFoot');
    expect(painReplyKey(['ankle'])).toBe('v3.pain.replyFoot');
    expect(painReplyKey(['achilles'])).toBe('v3.pain.replyAchilles');
    expect(painReplyKey(['tibia'])).toBe('v3.pain.replyShin');
  });

  test('nothing hurting has its own line, and no zone has none', () => {
    expect(painReplyKey(['none'])).toBe('v3.pain.replyNone');
    expect(painReplyKey([])).toBeNull();
  });

  test('every spot on the drawing names a place', () => {
    for (const zone of PAIN_SPOTS) expect(firstAreaOf([zone])).not.toBeNull();
  });
});

describe('the side question', () => {
  test('asks about a leg above the ankle and a foot below it', () => {
    expect(sideAskKey(['heel'])).toBe('v3.side.askFoot');
    expect(sideAskKey(['toes', 'calf'])).toBe('v3.side.askFoot');
    expect(sideAskKey(['calf'])).toBe('v3.side.askLeg');
    expect(sideAskKey(['achilles'])).toBe('v3.side.askLeg');
    expect(sideAskKey(['tibia'])).toBe('v3.side.askLeg');
  });

  test('says her place back as one whole string', () => {
    expect(placeKey({ pain: ['heel'] }, 'left')).toBe('onboarding.where.heelLeft');
    expect(placeKey({ pain: ['calf'], side: ['both'] })).toBe('onboarding.where.calfBoth');
    expect(placeKey({ pain: ['none'] }, 'left')).toBeNull();
  });
});

describe('the morning number', () => {
  test('wears a pose by its band', () => {
    expect(morningPose(0)).toEqual({ rig: 'handsUp', state: 'happy' });
    expect(morningPose(1).rig).toBe('idle');
    expect(morningPose(3).rig).toBe('idle');
    expect(morningPose(4)).toEqual({ rig: 'pain', state: 'idle', ache: true });
    expect(morningPose(6).rig).toBe('pain');
    expect(morningPose(7).rig).toBe('sad');
  });

  test('the sad face deepens from 0.4 at 7 to 1 at 10', () => {
    expect(morningPose(7).intensity).toBeCloseTo(0.4);
    expect(morningPose(10).intensity).toBeCloseTo(1);
    expect(morningPose(8).intensity!).toBeGreaterThan(morningPose(7).intensity!);
  });

  test('has a line for every band', () => {
    expect(morningLineKey(0)).toBe('v3.morning.zero');
    expect(morningLineKey(2)).toBe('v3.morning.mild');
    expect(morningLineKey(5)).toBe('v3.morning.middle');
    expect(morningLineKey(9)).toBe('v3.morning.hard');
  });
});

describe('the date to compare on', () => {
  test('is eighteen days from today (first test on day 5, then a fortnight)', () => {
    expect(retestDate(new Date(2026, 11, 2)).getDate()).toBe(20);
    expect(retestDate(new Date(2026, 11, 20)).getMonth()).toBe(0);
  });
});

describe('how long it has hurt', () => {
  test('every answer has a reply', () => {
    for (const value of ['weeks', 'months', 'year', 'longer']) expect(durationReplyKey(value)).not.toBeNull();
    expect(durationReplyKey('forever')).toBeNull();
  });
});

describe('the safety check', () => {
  test('nothing or numbness says a line, nobody is stopped', () => {
    expect(safetyOutcome(['none'])).toEqual({ kind: 'reply', line: 'v3.safety.replyNone' });
    expect(safetyOutcome([])).toEqual({ kind: 'reply', line: 'v3.safety.replyNone' });
    expect(safetyOutcome(['numb'])).toEqual({ kind: 'reply', line: 'v3.safety.replyNumb' });
  });

  test('a calf, a pop or diabetes opens the doctor sheet', () => {
    expect(safetyOutcome(['calf'])).toEqual({ kind: 'sheet', sheet: 'doctor' });
    expect(safetyOutcome(['fall', 'pop'])).toEqual({ kind: 'sheet', sheet: 'doctor' });
    expect(safetyOutcome(['diabetes', 'numb'])).toEqual({ kind: 'sheet', sheet: 'doctor' });
  });

  test('only a fall opens the seated sheet', () => {
    expect(safetyOutcome(['fall'])).toEqual({ kind: 'sheet', sheet: 'seated' });
    expect(safetyOutcome(['fall', 'numb'])).toEqual({ kind: 'sheet', sheet: 'seated' });
  });
});
