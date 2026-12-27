import { expect, test } from 'bun:test';

import { morningRoute } from './morning-route';
import { onWidgetIntent, receiveWidgetPath, type WidgetIntent } from './widget-intent';

const morning = { key: 'first-step:10', morning: true, target: 'first_steps_reminder', deliveredAt: 10 } as const;
const work = { key: 'on-feet:20', morning: false, target: 'at_work', deliveredAt: 20 } as const;

test('a cold widget URL survives until the root subscribes once; warm URLs are separate taps', () => {
  const received: WidgetIntent[] = [];
  expect(receiveWidgetPath('walkito:///?checkin=hurts')).toBe(true);
  const stop = onWidgetIntent((intent) => received.push(intent));
  stop();
  const again = onWidgetIntent((intent) => received.push(intent));
  try {
    expect(receiveWidgetPath('walkito.dev:///?checkin=fine')).toBe(true);
    expect(receiveWidgetPath('/?checkin=open')).toBe(true);
    expect(receiveWidgetPath('walkito://open/today?checkin=hurts')).toBe(false);
    expect(receiveWidgetPath('walkito:///?open=plan&checkin=hurts')).toBe(false);
    expect(receiveWidgetPath('walkito:///?checkin=unknown')).toBe(false);
    expect(receiveWidgetPath('https://example.test/?checkin=fine')).toBe(false);
    expect(received).toEqual(['hurts', 'fine', 'open']);
  } finally {
    again();
  }
});

test('warm and cold targets wait for activation and the guarded stack, and suppress the automatic open', () => {
  const route = morningRoute(undefined);
  route.receive(work);
  expect(route.take(false, true, false)).toBeNull();
  expect(route.take(true, false, false)).toBeNull();
  route.receive(work);
  expect(route.take(true, true, false)).toEqual({ tap: work, open: true });
  expect(route.take(true, true, true)).toBeNull();
  route.background();
  route.receive(morning);
  expect(route.take(true, true, false)).toEqual({ tap: morning, open: true });
  route.receive(work);
  expect(route.take(true, true, false)).toBeNull();
  const restored = morningRoute(morning.key);
  restored.receive(morning);
  expect(restored.take(true, true, false)).toBeNull();
});

test('a due open that only navigated Home must not swallow a late notification', () => {
  const route = morningRoute(undefined, 'home');
  expect(route.take(true, true, true)).toEqual({ tap: null, open: true });
  route.receive(morning);
  expect(route.take(true, true, false)).toEqual({ tap: morning, open: true });
  route.receive(morning);
  expect(route.take(true, true, false)).toBeNull();
});

test('taps during a run are consumed, not replayed when the player closes', () => {
  const route = morningRoute(undefined);
  route.receive(morning, true);
  expect(route.wantsMorning()).toBe(false);
  expect(route.take(true, true, false, true)?.open).toBe(false);
  route.receive(work);
  expect(route.take(true, true, false, true)?.open).toBe(false);
  const hurts = { key: null, morning: false, target: 'hurts', deliveredAt: 30 } as const;
  route.receive(hurts, true);
  expect(route.take(true, true, false)?.open).toBe(false);
  route.receive(work);
  route.receive(morning);
  expect(route.take(true, true, false)).toBeNull();
  route.receive(hurts);
  expect(route.take(true, true, false)).toEqual({ tap: hurts, open: true });
});
