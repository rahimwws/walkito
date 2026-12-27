import { mock, setSystemTime } from 'bun:test';
import assert from 'node:assert/strict';
import { createElement, type ReactNode } from 'react';

import type { SessionViewProps } from '@/widgets/session-player';

const { renderToStaticMarkup } = require('react-dom/server');
const events: string[] = [];
let view: SessionViewProps;
let swipe: () => void;
mock.module('react-native', () => ({
  StyleSheet: { create: Object },
  Modal: ({ onRequestClose, children }: { onRequestClose: () => void; children: ReactNode }) => { swipe = onRequestClose; return children; },
}));
mock.module('react-native-gesture-handler', () => ({ GestureHandlerRootView: 'div' }));
mock.module('@/widgets/session-player', () => ({ SessionView: (props: SessionViewProps) => { view = props; return null; } }));
mock.module('@/shared/lib/theme', () => ({ useColorScheme: () => 'light' }));
mock.module('@/shared/lib/analytics', () => ({ track: (name: string) => events.push(name) }));
mock.module('@/entities/session', () => ({ markDayOneOpen() {}, dropDayOneAsk() {}, requestDayOneStart() {} }));
mock.module('@/entities/purchase', () => ({ askForPlans() {}, useLookingAround() {}, finishFreeStart() {} }));
mock.module('@/entities/notifications', () => ({ refresh() {} }));
mock.module('@/features/next-session/model/access', () => ({ reminderAccess() {} }));
const program = await import('@/entities/program');
const first = await import('@/features/first-session/model/day-one');
const reminders = await import('@/features/next-session/model/sessions');
const { nextAsk, noteAsk } = await import('@/features/next-session/model/store');
mock.module('@/features/first-session', () => first);
mock.module('@/features/next-session', () => reminders);
mock.module('@/shared/config', () => ({ colors: {}, palette: { light: {} } }));
const { DayOneSession } = await import('@/widgets/day-one-session');
const { RoutinePlayer } = await import('@/widgets/routine-player');
const { rememberFeedback } = await import('@/widgets/session-player/model/session-done');

setSystemTime(new Date(2026, 11, 20, 23, 59));
program.startProgram({ planLength: 84, progressionOffset: 0, focus: 'foot' });
const outcome = { early: false, skipped: [] };
const count = (name: string) => events.filter(event => event === name).length;
function open(dayOne: boolean, close: () => void) {
  program.beginSession();
  const run = first.dayOneRun();
  renderToStaticMarkup(dayOne
    ? createElement(DayOneSession, { run, onClose: close })
    : createElement(RoutinePlayer, { routine: { ...run, title: '', free: false }, onClose: close, onFinished: close }));
  return run;
}

for (const dayOne of [true, false]) {
  open(dayOne, () => {});
  view!.onBack();
  assert.equal(program.sessions().length, 0);
  const run = open(dayOne, () => {});
  view!.onComplete!({ early: false, skipped: run.steps.map(step => step.exerciseId) });
  swipe!();
  assert.equal(program.sessions().length, 0);
}
for (const dayOne of [true, false, false, false]) {
  const before = program.sessions();
  setSystemTime(new Date(2026, 11, 20 + before.length, 23, 59));
  const started = Date.now();
  let closes = 0;
  open(dayOne, () => { closes++; });
  setSystemTime(started + 120_000);
  view!.onComplete!(outcome);
  view!.onComplete!(outcome);
  const total = before.length + 1;
  assert.equal(closes, 0);
  assert.equal(first.dayOneDone(), true);
  assert.equal(program.sessions().length, total);
  assert.equal(count('session_completed'), 1);
  assert.equal(count('day1_session_completed'), 1);
  assert.equal(count('library_routine_completed'), total - 1);
  assert.equal(program.sessions().at(-1)?.date, program.todayKey(started));
  assert.equal(program.sessions().at(-1)?.feedback, null);
  const id = program.sessions().at(-1)?.id;
  rememberFeedback(dayOne ? 'right' : 'hurt', started);
  assert.equal(program.sessions().at(-1)?.id, id);
  assert.equal(program.sessions().at(-1)?.feedback, dayOne ? 'ok' : 'hard');
  assert.deepEqual(program.sessions().slice(0, -1), before);
  assert.equal(nextAsk(), total === 1 || total === 3 ? total : null);
  if (total === 1 || total === 3) noteAsk(total);
  if (total <= 2) swipe!();
  view!.onFinish!(outcome);
  swipe!();
  assert.equal(closes, 1);
  assert.equal(program.sessions().length, total);
  assert.equal(count('session_completed'), 1);
  assert.equal(count('library_routine_completed'), total - 1);
}
const partial = open(false, () => {});
view!.onComplete!({ early: false, skipped: [partial.steps[0].exerciseId] });
assert.deepEqual(program.sessions().at(-1)?.exercises.map(move => move.status), ['skipped', 'done']);
assert.equal(count('session_completed'), 1);
assert.equal(count('library_routine_completed'), 4);
swipe!();
assert.equal(program.sessions().length, 5);
