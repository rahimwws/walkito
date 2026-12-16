import { describe, expect, test } from 'bun:test';

import { outcomeOf } from '../../model/outcome';
import { V3_SEED } from '../../model/steps';
import { morningPatch, wakeMinutesOf, weekPatch } from './plan-habit';

describe('the morning plan', () => {
  test('a time is not permission: both intentions submit the time shown, not an OS state', () => {
    expect(morningPatch({}, 'yes')).toEqual({ wake: '420', notify: 'yes' });
    expect(morningPatch({ wake: ['465'], notifyAsked: 'yes' }, 'no')).toEqual({ wake: '465', notify: 'no' });
    expect(morningPatch({ wake: '0', notify: 'no' }, 'yes')).toEqual({ wake: '0', notify: 'yes' });
  });

  test('Back and the same answer preserve the clock, invalid saved values show the regular default', () => {
    const answer = morningPatch({ wake: '391' }, 'yes');
    expect(morningPatch(answer, 'yes')).toEqual(answer);
    for (const wake of ['', ' ', '-1', '1440', '7:00']) expect(wakeMinutesOf({ wake })).toBe(420);
  });
});

describe('the weekly plan and equipment', () => {
  test('accepting the initial schedule without equipment still answers every field', () => {
    const patch = weekPatch(V3_SEED);
    expect(patch).toEqual({ planDays: ['days5'], planMinutes: ['min5'], equipment: ['none'] });
    expect(weekPatch({})).toEqual(patch);
    expect(weekPatch(patch)).toEqual(patch);
    expect(outcomeOf(patch).settings.equipmentMissing).toHaveLength(5);
  });

  test('a changed schedule and multiple items reach the plan using the original answer ids', () => {
    const patch = weekPatch({ planDays: ['days3'], planMinutes: ['min10'], equipment: ['none', 'towel', 'ball'] });
    expect(patch.equipment).toEqual(['towel', 'ball']);
    const settings = outcomeOf(patch).settings;
    expect(settings.daysPerWeek).toBe(3);
    expect(settings.defaultMinutes).toBe(10);
    expect(settings.equipmentMissing).not.toContain('towel');
    expect(settings.equipmentMissing).not.toContain('ball');
    expect(settings.equipmentMissing).toContain('band');
  });
});
