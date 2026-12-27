import { describe, expect, test } from 'bun:test';

import { RELIEF_HOWS, reliefFor, seatedOnlyFor } from './pick';

const base = { zones: ['heel'] as const, seatedOnly: false, gentle: false };

describe('reliefFor', () => {
  test('each chip maps to its existing session for a foot', () => {
    expect(reliefFor({ ...base, how: 'first_steps' })).toEqual({ kind: 'protocol', id: 'first_steps' });
    expect(reliefFor({ ...base, how: 'flare' })).toEqual({ kind: 'protocol', id: 'flare' });
    expect(reliefFor({ ...base, how: 'at_work' })).toEqual({ kind: 'protocol', id: 'at_work' });
    expect(reliefFor({ ...base, how: 'pre_run' })).toEqual({ kind: 'protocol', id: 'pre_run' });
    expect(reliefFor({ ...base, how: 'post_run' })).toEqual({ kind: 'protocol', id: 'post_run' });
    expect(reliefFor({ ...base, how: 'aching' })).toEqual({ kind: 'zones', ids: ['fascia_stretch', 'foot_roll', 'short_foot_seated'] });
  });

  test('morning for a calf alone is the calf list, not the foot routine', () => {
    expect(reliefFor({ ...base, zones: ['calf'], how: 'first_steps' })).toEqual({
      kind: 'zones',
      ids: ['calf_stretch_straight', 'calf_stretch_bent', 'foot_roll'],
    });
  });

  test('the morning reminder opens the promised routine even for a calf, unless safety overrides it', () => {
    const reminder = { ...base, zones: ['calf'] as const, how: 'first_steps' as const, morningReminder: true };
    expect(reliefFor(reminder)).toEqual({ kind: 'protocol', id: 'first_steps' });
    expect(reliefFor({ ...reminder, gentle: true })).toEqual({ kind: 'protocol', id: 'flare' });
  });

  test('a gentle day turns every chip into the flare session', () => {
    for (const how of RELIEF_HOWS) expect(reliefFor({ ...base, how, gentle: true })).toEqual({ kind: 'protocol', id: 'flare' });
  });

  test('seated only allows nothing standing', () => {
    expect(reliefFor({ ...base, how: 'first_steps', seatedOnly: true })).toEqual({ kind: 'protocol', id: 'first_steps' });
    for (const how of ['at_work', 'pre_run', 'post_run', 'aching'] as const)
      expect(reliefFor({ ...base, how, seatedOnly: true })).toEqual({ kind: 'protocol', id: 'flare' });
    expect(reliefFor({ ...base, zones: ['calf'], how: 'first_steps', seatedOnly: true })).toEqual({ kind: 'protocol', id: 'flare' });
  });

  test('no zone still gets a session', () => {
    expect(reliefFor({ ...base, zones: [], how: 'aching' })).toEqual({ kind: 'zones', ids: ['fascia_stretch', 'calf_stretch_straight', 'foot_roll'] });
  });
});

describe('seatedOnlyFor', () => {
  test('reads the onboarding safety answers', () => {
    expect(seatedOnlyFor(undefined)).toBe(false);
    expect(seatedOnlyFor(['none'])).toBe(false);
    expect(seatedOnlyFor(['numb'])).toBe(false);
    expect(seatedOnlyFor(['fall'])).toBe(true);
    expect(seatedOnlyFor(['diabetes', 'numb'])).toBe(true);
  });
});
