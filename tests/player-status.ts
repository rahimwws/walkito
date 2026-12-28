import { mock } from 'bun:test';
import assert from 'node:assert/strict';
import { act, createElement, useLayoutEffect, type ReactNode } from 'react';

import type { SessionViewProps } from '@/widgets/session-player';

process.env.EXPO_OS = 'ios';
let view: SessionViewProps;
const styles: string[] = [];
let page: 'light' | 'dark' = 'light';
let modal: { visible: boolean; onShow(): void; onDismiss(): void; onRequestClose(): void; children: ReactNode };
function Bar({ style, barStyle }: { style?: string; barStyle?: string }) {
  useLayoutEffect(() => {
    styles.push((style ?? barStyle)!);
    return () => { styles.pop(); };
  }, [style, barStyle]);
  return null;
}
mock.module('expo-router', () => ({ router: {}, useRootNavigationState() {}, unstable_useIsNavigating() {} }));
mock.module('expo-status-bar', () => ({ StatusBar: Bar }));
mock.module('react-native', () => ({
  StyleSheet: { create: Object },
  Platform: { OS: 'ios' },
  StatusBar: Bar,
  Modal: (props: typeof modal) => { modal = props; return props.children; },
}));
mock.module('react-native-gesture-handler', () => ({ GestureHandlerRootView: ({ children }: { children: ReactNode }) => children }));
const { ModalStatusBar } = await import('@/shared/ui/root-modal');
mock.module('@/widgets/session-player', () => ({ SessionView: (props: SessionViewProps) => {
  view = props;
  return createElement(ModalStatusBar, { style: page });
} }));
mock.module('@/shared/lib/theme', () => ({ useColorScheme: () => 'light' }));
mock.module('@/shared/lib/analytics', () => ({ track() {} }));
mock.module('@/entities/session', () => ({ markDayOneOpen() {}, dropDayOneAsk() {}, requestDayOneStart() {} }));
mock.module('@/entities/purchase', () => ({ askForPlans() {}, useLookingAround() {}, finishFreeStart() {} }));
mock.module('@/features/next-session', () => ({ noteRoutineFinished() {} }));
const first = await import('@/features/first-session/model/day-one');
mock.module('@/features/first-session', () => first);
mock.module('@/shared/config', () => ({ colors: {}, palette: { light: {} } }));
const { DayOneSession } = await import('@/widgets/day-one-session');
const { RoutinePlayer } = await import('@/widgets/routine-player');

const outcome = { early: false, skipped: [] };
const { createRoot } = require('react-dom/client');
const windowStub = { HTMLIFrameElement: class {} };
const documentStub = { nodeType: 9, addEventListener() {}, defaultView: windowStub };
let frame: (() => void) | undefined;
Object.assign(globalThis, {
  window: windowStub, IS_REACT_ACT_ENVIRONMENT: true,
  requestAnimationFrame: (fn: () => void) => { frame = fn; return 1; },
  cancelAnimationFrame: () => { frame = undefined; },
});
const root = createRoot({ nodeType: 1, tagName: 'DIV', ownerDocument: documentStub, addEventListener() {} });
for (const [dayOne, tab] of [[false, 'dark'], [false, 'light'], [true, 'dark']] as const) {
  const run = first.dayOneRun();
  const closed: boolean[] = [];
  const close = ({ finished }: { finished: boolean }) => { closed.push(finished); };
  const render = (active: boolean) => act(() => {
    root.render([
      createElement(Bar, { key: 'tab', style: tab }),
      dayOne ? createElement(DayOneSession, { key: 'player', run: active ? run : null, onClose: close })
        : active && createElement(RoutinePlayer, {
          key: 'player', routine: { ...run, title: '', free: false },
          onClose: () => closed.push(false), onFinished: () => closed.push(true),
        }),
    ]);
  });
  render(false);
  assert.deepEqual(styles, [tab]);
  for (const finish of [false, true]) {
    page = dayOne ? 'dark' : 'light';
    render(true);
    assert.deepEqual(styles, [tab, 'default']);
    act(() => { frame!(); });
    assert.equal(modal!.visible, true);
    assert.deepEqual(styles, [tab, 'default']);
    act(() => { modal.onShow(); });
    assert.deepEqual(styles, [tab, page]);
    for (const style of ['light', 'dark', 'light', 'dark'] as const) {
      page = style;
      render(true);
      assert.deepEqual(styles, [tab, page]);
    }
    act(() => {
      if (finish) {
        view.onComplete!(outcome);
        view.onFinish!(outcome);
      } else if (dayOne) modal.onRequestClose();
      else view.onBack();
    });
    assert.equal(modal!.visible, false);
    assert.deepEqual(closed, finish ? [false] : []);
    act(() => { modal.onDismiss(); });
    assert.deepEqual(closed, finish ? [false, true] : [false]);
    render(false);
    assert.deepEqual(styles, [tab]);
  }
  act(() => { root.render(null); });
}
act(() => { root.unmount(); });
