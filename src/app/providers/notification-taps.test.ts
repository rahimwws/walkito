import { expect, test } from 'bun:test';

import { tapQueue } from './notification-taps';

test('a cold launch in the background does not consume the response before activation', () => {
  const sent: string[] = [];
  const taps = tapQueue<string>('previous:0', (id) => sent.push(id));
  taps.receive('previous:0', 'old', true);
  taps.receive('first-step:1', 'first-step', true);
  taps.receive('first-step:1', 'first-step', true);
  expect(sent).toEqual([]);
  taps.foreground();
  taps.receive('first-step:1', 'first-step', false);
  expect(sent).toEqual(['first-step:1']);
});

test('a tap heard by the listener and the activation read counts once, independent of delivery age', () => {
  const sent: string[] = [];
  const taps = tapQueue<string>(undefined, (_id, value) => sent.push(value));
  taps.receive('first-step:1', 'morning', true);
  taps.receive('first-step:1', 'morning', false);
  taps.foreground();
  taps.receive('first-step:2', 'tomorrow', false);
  taps.receive('first-step:1', 'morning', false);
  expect(sent).toEqual(['morning', 'tomorrow']);
});

test('an ordinary wake with no tap is not an open, nor is a consumed response retained across launches', () => {
  const sent: string[] = [];
  const taps = tapQueue<string>('first-step:1', (id) => sent.push(id));
  taps.foreground();
  taps.receive('first-step:1', 'morning', false);
  taps.foreground();
  expect(sent).toEqual([]);
});
