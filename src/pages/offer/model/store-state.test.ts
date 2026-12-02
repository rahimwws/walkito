import { describe, expect, test } from 'bun:test';

import { storeStateOf } from './store-state';

describe('what the store has told the page', () => {
  test('no answer yet is loading, until the last ask failed', () => {
    expect(storeStateOf({ loaded: false, unreachable: false, kinds: 3 })).toBe('loading');
    expect(storeStateOf({ loaded: false, unreachable: true, kinds: 3 })).toBe('unreachable');
  });

  test('an answer with nothing to sell is empty, whatever failed after it', () => {
    expect(storeStateOf({ loaded: true, unreachable: false, kinds: 0 })).toBe('empty');
    expect(storeStateOf({ loaded: true, unreachable: true, kinds: 0 })).toBe('empty');
  });

  test('an answer with plans is ready, even after a later ask failed', () => {
    expect(storeStateOf({ loaded: true, unreachable: false, kinds: 2 })).toBe('ready');
    expect(storeStateOf({ loaded: true, unreachable: true, kinds: 1 })).toBe('ready');
  });
});
