import { afterEach, beforeEach, expect, test } from 'bun:test';
import { act, createElement, useEffect } from 'react';

import { openDiscount, oweCompletion, seen, take, type SellingStep } from '@/entities/offer';
import { kv } from '@/shared/lib/storage';

import { canOpenFree, pendingPrice, useWallStep } from './wall-step';

const { createRoot } = require('react-dom/client');
const windowStub = { HTMLIFrameElement: class {} };
const documentStub = { nodeType: 9, addEventListener() {}, defaultView: windowStub };

beforeEach(() => {
  Object.assign(globalThis, { window: windowStub, IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'window');
  Reflect.deleteProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
  for (const key of ['intro', 'pay', 'pending', 'done']) kv.remove(`offer/programme/${key}`);
  kv.remove('offer/programme');
});

function mount(reminder = false) {
  const root = createRoot({ nodeType: 1, tagName: 'DIV', ownerDocument: documentStub, addEventListener() {} });
  let wall: ReturnType<typeof useWallStep>;
  function Wall() {
    wall = useWallStep();
    useEffect(() => wall.move(reminder && canOpenFree(wall.step, false) ? 'free' : pendingPrice()), []);
    return null;
  }
  act(() => { root.render(createElement(Wall)); });
  return {
    step: () => wall.step,
    remind: () => act(() => { if (canOpenFree(wall.step, false)) wall.move('free'); }),
    move: (step: SellingStep | null) => act(() => wall.move(step)),
    unmount: () => act(() => { root.unmount(); }),
  };
}

test('a free reminder interrupts only selling steps outside a payment', () => {
  for (const step of ['pay', 'again', 'plans', 'sheet', 'price', 'month', 'once', 'dates', 'keep', 'permission', 'card', 'push'] as const) {
    expect(canOpenFree(step, false)).toBe(true);
    expect(canOpenFree(step, true)).toBe(false);
  }
  for (const step of ['free', 'play', 'felt', 'early', 'softer', 'done', 'next', 'paid'] as const) {
    expect(canOpenFree(step, false)).toBe(false);
  }
});

test('a warm reminder replaces the first checkout or its exit without interrupting feedback', () => {
  for (const step of ['pay', 'keep'] as const) {
    const wall = mount();
    wall.move(step);
    wall.remind();
    expect(wall.step()).toBe('free');
    wall.move('early');
    wall.remind();
    expect(wall.step()).toBe('early');
    wall.unmount();
  }
});

for (const beforeMount of [true, false]) {
  test(`cold reminder ${beforeMount ? 'before' : 'after'} checkout mounts leads to one offer then Home`, () => {
    const wall = mount(beforeMount);
    if (!beforeMount) {
      expect(wall.step()).toBe('pay');
      wall.remind();
    }
    expect(wall.step()).toBe('free');
    expect(seen('intro')).toBe(true);
    oweCompletion(true);
    wall.move('felt');
    wall.move('done');
    wall.move(null);
    wall.unmount();
    const home = mount();
    expect(home.step()).toBeNull();
    home.unmount();
  });
}

test('a cold reminder supersedes a saved discount without reopening it after the session', () => {
  const offer = mount();
  offer.move('price');
  openDiscount();
  offer.unmount();
  const wall = mount(true);
  expect(wall.step()).toBe('free');
  wall.move(null);
  wall.unmount();
  expect(pendingPrice()).toBeNull();
});

test('changing presenters does not spend the intro; leaving checkout does', () => {
  const onboarding = mount();
  expect(onboarding.step()).toBe('pay');
  take('pay');
  onboarding.move('plans');
  onboarding.unmount();
  expect(seen('intro')).toBe(false);
  const home = mount();
  expect(home.step()).toBe('pay');
  home.move('keep');
  home.unmount();
  expect(pendingPrice()).toBeNull();
});

test('remounting restores the completed session or the same live discount until dismissal or purchase', () => {
  take('intro');
  oweCompletion(true);
  const player = mount();
  expect(player.step()).toBe('done');
  player.unmount();
  const home = mount();
  expect(home.step()).toBe('done');
  home.move(null);
  expect(pendingPrice()).toBeNull();
  home.move('push');
  openDiscount();
  home.unmount();
  const cold = mount();
  expect(cold.step()).toBe('push');
  cold.move('paid');
  cold.unmount();
  expect(pendingPrice()).toBeNull();
});
