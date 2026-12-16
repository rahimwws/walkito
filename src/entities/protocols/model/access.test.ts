import { describe, expect, test } from 'bun:test';

import { protocolById, routineLocked, type ProtocolId } from './protocols';

const open = (id: ProtocolId, access: { entitled: boolean; looking: boolean }) => !routineLocked(protocolById(id), access);

describe('free routines', () => {
  test('first_steps (2 min) and morning (3 min) are open to everybody, looking around included', () => {
    for (const id of ['first_steps', 'morning'] as const) {
      expect(open(id, { entitled: false, looking: true })).toBe(true);
      expect(open(id, { entitled: false, looking: false })).toBe(true);
      expect(open(id, { entitled: true, looking: false })).toBe(true);
    }
  });
  test('they are distinct routines', () => {
    expect(protocolById('first_steps').minutes).toBe(2);
    expect(protocolById('morning').minutes).not.toBe(2);
  });
  test('the morning stretch switches feet after 100 seconds rather than repeating an indistinguishable step', () => {
    expect(protocolById('morning').steps).toEqual([
      { exerciseId: 'fascia_stretch', seconds: 200, switchAtHalf: true },
    ]);
  });
  test('the flare is free after access ends but closed while looking around', () => {
    expect(open('flare', { entitled: false, looking: false })).toBe(true);
    expect(open('flare', { entitled: false, looking: true })).toBe(false);
  });
  test('paid routines stay closed without access', () => {
    for (const id of ['pre_run', 'post_run', 'at_work'] as const) {
      expect(open(id, { entitled: false, looking: false })).toBe(false);
      expect(open(id, { entitled: true, looking: false })).toBe(true);
    }
  });
});
