import { expect, test } from 'bun:test';
import { movementPause } from './movement-pause';

test('a stop, any safety answer or high first steps pause the rest of the local day', () => {
  const completedAt = new Date(2026, 11, 18, 11).getTime();
  const tomorrow = new Date(2026, 11, 19, 0).getTime();
  expect(movementPause(null, completedAt)).toBeNull();
  expect(movementPause({ completedAt, safety: ['none'], morningPain: 5 }, completedAt)).toBeNull();
  for (const [reply, reason] of [
    [{ safety: ['fall'] }, 'safety'],
    [{ safety: ['diabetes'] }, 'safety'],
    [{ morningPain: 6 }, 'high'],
    [{ motionStopped: true }, 'stop'],
  ] as const) {
    const saved = { ...reply, completedAt };
    expect(movementPause(saved, tomorrow - 1)).toBe(reason);
    expect(movementPause(saved, tomorrow)).toBeNull();
  }
});
