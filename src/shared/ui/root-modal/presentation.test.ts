import { afterEach, beforeEach, expect, spyOn, test } from 'bun:test';
import { act, createElement } from 'react';

import { sheetDepth, useRootPresentation } from './presentation';

const { createRoot } = require('react-dom/client');
const windowStub = { HTMLIFrameElement: class {} };
const documentStub = { nodeType: 9, addEventListener() {}, defaultView: windowStub };
const stack = (...names: string[]) => ({
  index: 0, routes: [{ name: '__root', state: { index: names.length - 1, routes: names.map(name => ({ name })) } }],
});

beforeEach(() => {
  Object.assign(globalThis, { window: windowStub, IS_REACT_ACT_ENVIRONMENT: true });
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'window');
  Reflect.deleteProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT');
});

test('pop the native presentations back to the existing tab, including a move over a session', () => {
  for (const name of ['relief/how', 'relief/session', 'move/[id]', 'day/[day]', 'sheet/[name]', 'why', 'first-step-time', 'trial-review', 'youre-in']) {
    expect(sheetDepth(stack('(tabs)', name))).toBe(1);
  }
  expect(sheetDepth(stack('(tabs)', 'relief/session', 'move/[id]'))).toBe(2);
  expect(sheetDepth(stack('(tabs)', 'relief/session', 'settings'))).toBe(2);
  expect(sheetDepth(stack('move/[id]'))).toBe(0);
  expect(sheetDepth(stack('(tabs)', 'settings'))).toBeNull();
  expect(sheetDepth(stack('onboarding'))).toBeNull();
});

test('wait for the sheet, retry a refused presentation until onShow, then allow a second locked tap', () => {
  const root = createRoot({ nodeType: 1, tagName: 'DIV', ownerDocument: documentStub, addEventListener() {} });
  const timers = spyOn(globalThis, 'setTimeout');
  const pops: number[] = [];
  const dismiss = (count: number) => { pops.push(count); };
  let modal: ReturnType<typeof useRootPresentation> = null;
  function Host({ sheet, navigating }: { sheet: string; navigating: boolean }) {
    modal = useRootPresentation(sheet ? stack('(tabs)', sheet) : stack('(tabs)'), navigating, dismiss);
    return null;
  }
  function ask(sheet = '', navigating = false) {
    act(() => { root.render(createElement(Host, { sheet, navigating })); });
    return modal;
  }
  function notNow() {
    act(() => { root.render(null); });
  }
  try {
    expect(ask('relief/how')).toBeNull();
    expect(pops).toEqual([1]);
    expect(ask('relief/how', true)).toBeNull();
    expect(ask('', true)).toBeNull();
    const refused = ask()!;
    expect(refused.attempt).toBe(0);
    expect(refused.shown).toBe(false);
    const [retry, delay] = timers.mock.calls.at(-1)!;
    expect(delay).toBe(650);
    if (typeof retry !== 'function') throw new Error('Missing retry');
    act(() => { retry(); });
    const slow = ask()!;
    expect(slow.attempt).toBe(1);
    const [retrySlow, longer] = timers.mock.calls.at(-1)!;
    expect(longer).toBe(1300);
    if (typeof retrySlow !== 'function') throw new Error('Missing second retry');
    act(() => { retrySlow(); });
    const accepted = ask()!;
    expect(accepted.attempt).toBe(2);
    expect(timers.mock.calls.at(-1)?.[1]).toBe(2600);
    act(() => refused.onShow());
    act(() => slow.onShow());
    expect(ask()?.shown).toBe(false);
    act(() => accepted.onShow());
    expect(ask()?.shown).toBe(true);
    act(() => { retry(); });
    expect(ask()?.attempt).toBe(2);
    notNow();
    expect(ask('move/[id]')).toBeNull();
    expect(pops).toEqual([1, 1]);
    const second = ask()!;
    expect(second.attempt).toBe(0);
    expect(second.shown).toBe(false);
    expect(timers.mock.calls.at(-1)?.[1]).toBe(650);
    act(() => second.onShow());
    notNow();
  } finally {
    act(() => { root.unmount(); });
    timers.mockRestore();
  }
});
