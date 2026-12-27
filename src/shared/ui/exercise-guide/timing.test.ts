import { expect, test } from 'bun:test';

import { guideFrame, stepAt, type Timing } from './timing';

const stretch: Timing = {
  fps: 30, background: '#F8F3ED', frames: 293, opening: [0, 106], loop: [107, 292],
  top: [165, 224], stay: true, after: 'back', steps: [0, 66, 107],
};

test('the setup plays once, including both ends of each section', () => {
  for (let frame = 0; frame < 900; frame++) {
    expect(guideFrame(stretch, frame / 30)).toBe(frame < 107 ? frame : 107 + (frame - 107) % 186);
  }
  expect([0, 65, 66, 106, 107, 292].map(frame => stepAt(stretch, frame))).toEqual([0, 0, 1, 1, 2, 2]);
  expect(stepAt({ ...stretch, steps: [0, null, 80] }, 79)).toBe(0);
});

test('a plain countdown holds for the catalogue duration, not the demo duration', () => {
  const pose = (s: number) => guideFrame(stretch, s, { hold: 10 });
  expect(pose(0)).toBe(0);
  expect(pose(5.5)).toBe(165);
  expect(pose(7.3)).toBe(161);
  expect(pose(15.49)).toBeGreaterThanOrEqual(161);
  expect(pose(15.5)).toBe(225);
  expect(pose(18)).toBeGreaterThanOrEqual(107);
});

test('an explicit hold releases only when the rest starts, and repeats without setup', () => {
  const pose = (s: number) => guideFrame(stretch, s, { period: 15, hold: 10, skipOpening: true });
  expect(pose(0)).toBe(107);
  expect(pose(9.9)).toBeLessThanOrEqual(165);
  expect(pose(10)).toBe(225);
  expect(pose(14)).toBe(292);
  expect(pose(15)).toBe(107);
});

test('a single hold releases into the break and stays at rest until the next segment', () => {
  expect(guideFrame(stretch, 9.999, { hold: 10, period: 10 })).toBeGreaterThanOrEqual(161);
  expect([0, 1, 3, 10].map(s => guideFrame(stretch, s, { releasing: true }))).toEqual([225, 255, 292, 292]);
});

test('a tempo controls lift, hold and lowering, and a rolling move does not stop', () => {
  const move: Timing = { ...stretch, frames: 150, opening: null, loop: [0, 149], top: [60, 89], stay: false };
  const pose = (s: number) => guideFrame(move, s, { tempo: { up: 3, hold: 2, down: 3 } });
  expect([0, 1.5, 3, 5, 6.5, 8].map(pose)).toEqual([0, 30, 60, 90, 120, 0]);
  expect(guideFrame(move, 4, { hold: 30 })).toBe(120);
  expect(guideFrame(move, 1, { period: 2 })).toBe(75);
});
