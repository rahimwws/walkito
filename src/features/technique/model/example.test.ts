import { expect, test } from 'bun:test';

import assets from './assets.json';
import { exampleFor, sampleAt } from './example';
import { mayDraw, sample, type Id } from './motion';
import { matchesPilot } from './registration';

const tempo = { up: 3, hold: 2, down: 3 };

test('the raise uses the supplied phase lengths and ends on the floor', () => {
  const raise = exampleFor('heel_raise_plain', tempo);
  const start = raise[0].seconds;
  expect(sampleAt(raise, 0)?.phase).toBeUndefined();
  expect(sampleAt(raise, start + 1.5)?.t).toBe(0.5);
  expect(sampleAt(raise, start + 3)?.phase).toBe('hold');
  expect(sampleAt(raise, start + 4)?.t).toBe(1);
  expect(sampleAt(raise, start + 5)?.phase).toBe('down');
  expect(sample('heel_raise_plain', 'down', sampleAt(raise, start + 8)!.t)?.amount).toBe(0);
});

test('the roll goes out and back once, without wrapping onto the next cycle', () => {
  const roll = exampleFor('foot_roll', tempo);
  expect(roll.map((s) => s.phase)).toEqual([undefined, 'outbound', 'return']);
  expect(sample('foot_roll', 'outbound', 1)?.amount).toBe(sample('foot_roll', 'return', 0)?.amount);
  expect(sampleAt(roll, 60)).toMatchObject({ phase: 'return', t: 1 });
});

test('the stretch shows the setup and grip, enters once and stays there', () => {
  const stretch = exampleFor('fascia_stretch', tempo);
  expect(stretch.map((s) => s.phase)).toEqual([undefined, undefined, 'enter']);
  const end = sampleAt(stretch, 60)!;
  expect(sample('fascia_stretch', end.phase!, end.t)).toEqual({ amount: 1, direction: 0 });
  expect(sample('fascia_stretch', 'return', 1)).toBeNull();
});

test('the pilot rejects an unverified working side and unregistered assets', () => {
  for (const id of Object.keys(assets) as Id[]) {
    const steps = assets[id].steps.map((step, image) => ({ ...step, image, drawnSide: assets[id].drawnSide }));
    expect(matchesPilot(id, steps)).toBe(true);
    expect(matchesPilot(id, steps.slice(1))).toBe(false);
    expect(matchesPilot(id, steps.map((s) => ({ ...s, sha256: 'other' })))).toBe(false);
    expect(matchesPilot(id, steps.map((s) => ({ ...s, registrationPending: true })))).toBe(false);
    expect(mayDraw(id, 'left')).toBeNull();
    expect(mayDraw(id, 'right')).toBeNull();
    expect(mayDraw(id, null)).toEqual({ mirror: false });
  }
});
