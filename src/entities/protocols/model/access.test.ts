import { describe, expect, test } from 'bun:test';

import { openToEveryone, PICKED_SETS, protocolById, routineLocked, type ProtocolId } from './protocols';

const open = (id: ProtocolId, access: { entitled: boolean; looking: boolean }) => !routineLocked(protocolById(id), access);

describe('free routines', () => {
  test('one policy opens only pain relief, never a sports, work or strength session', () => {
    for (const enabled of [false, true]) {
      for (const id of ['aching', 'flare', 'first_steps', 'morning', 'post_run', ...PICKED_SETS] as const) {
        const protocol = id === 'aching' ? { free: false } : protocolById(id);
        const everyone = openToEveryone(id, enabled);
        const expected = ['first_steps', 'morning'].includes(id) || (enabled && ['aching', 'flare'].includes(id));
        expect(everyone).toBe(expected);
        expect(routineLocked({ ...protocol, everyone }, { entitled: false, looking: true })).toBe(!expected);
        expect(routineLocked({ ...protocol, everyone }, { entitled: false, looking: false })).toBe(!expected && id !== 'flare');
      }
    }
  });
  test('first_steps and morning are open to everybody, looking around included', () => {
    for (const id of ['first_steps', 'morning'] as const) {
      expect(open(id, { entitled: false, looking: true })).toBe(true);
      expect(open(id, { entitled: false, looking: false })).toBe(true);
      expect(open(id, { entitled: true, looking: false })).toBe(true);
    }
  });
  test('they are distinct routines with one shared stretch and cue', () => {
    const morning = protocolById('morning');
    const first = protocolById('first_steps');
    expect(first.id).toBe('first_steps');
    expect(first.steps).toBe(morning.steps);
    expect(first.cueKey).toBe(morning.cueKey);
    expect(first.minutes).toBe(5);
    expect(morning.minutes).toBe(5);
  });
  test('the morning stretch switches feet after ten full 14-second cycles', () => {
    expect(protocolById('morning').steps).toEqual([
      { exerciseId: 'fascia_stretch', seconds: 280, switchAtHalf: true },
    ]);
  });
  test('the flare is free after access ends but closed while looking around', () => {
    expect(open('flare', { entitled: false, looking: false })).toBe(true);
    const looking = { entitled: false, looking: true };
    expect(routineLocked({ ...protocolById('flare'), everyone: openToEveryone('flare', false) }, looking)).toBe(true);
    expect(open('flare', looking)).toBe(openToEveryone('flare'));
  });
  test('paid routines stay closed without access', () => {
    for (const id of ['pre_run', 'post_run', 'at_work'] as const) {
      expect(open(id, { entitled: false, looking: false })).toBe(false);
      expect(open(id, { entitled: true, looking: false })).toBe(true);
    }
  });
});
