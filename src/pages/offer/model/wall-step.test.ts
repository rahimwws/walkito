import { afterEach, beforeEach, expect, test } from 'bun:test';
import { act, createElement, useEffect } from 'react';

import { openDiscount, oweCompletion, seen, take, type SellingStep } from '@/entities/offer';
import { kv } from '@/shared/lib/storage';

import { pendingPrice, useWallStep } from './wall-step';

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

function mount() {
  const root = createRoot({ nodeType: 1, tagName: 'DIV', ownerDocument: documentStub, addEventListener() {} });
  let wall: ReturnType<typeof useWallStep>;
  function Wall() {
    wall = useWallStep();
    useEffect(() => wall.move(pendingPrice()), []);
    return null;
  }
  act(() => { root.render(createElement(Wall)); });
  return {
    step: () => wall.step,
    move: (step: SellingStep | null) => act(() => wall.move(step)),
    unmount: () => act(() => { root.unmount(); }),
  };
}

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
