import { describe, expect, test } from 'bun:test';

import { createMemoryKv } from '@/shared/lib/storage';

import { DECIDED_ARM_KEY, FORCED_ARM_KEY, armFromEnv, armFromFlag, createArmStore, type OnboardingArm } from './arm';

/** A store over a memory kv, with the flag and the env given and every
 * announcement and flag read counted. */
function make({ flag = null, env }: { flag?: string | boolean | null; env?: string } = {}) {
  const kv = createMemoryKv();
  const announced: OnboardingArm[] = [];
  let flagReads = 0;
  const store = createArmStore({
    kv,
    env,
    flag: () => {
      flagReads += 1;
      return flag;
    },
    announce: (arm) => announced.push(arm),
  });
  return { kv, store, announced, flagReads: () => flagReads };
}

describe('the flag as an arm', () => {
  test('v3 is the default: true, a variant, an unknown value, no answer', () => {
    for (const value of [true, 'test', 'v3', 'true', '', null, undefined]) expect(armFromFlag(value)).toBe('v3');
  });

  test('only the kill switch is classic: false, control, off', () => {
    for (const value of [false, 'control', 'off']) expect(armFromFlag(value)).toBe('classic');
  });
});

describe('the build-time override', () => {
  test('1 is v3, 0 is classic, anything else says nothing', () => {
    expect(armFromEnv('1')).toBe('v3');
    expect(armFromEnv('0')).toBe('classic');
    for (const value of [undefined, '', 'true', 'v3', '2']) expect(armFromEnv(value)).toBeNull();
  });
});

describe('the onboarding arm', () => {
  test('undecided until the gate decides', () => {
    const { store, announced, flagReads } = make({ flag: true });
    expect(store.arm()).toBeNull();
    expect(announced).toEqual([]);
    expect(flagReads()).toBe(0);
  });

  test('the flag decides, and the decision is kept and announced', () => {
    const { kv, store, announced } = make({ flag: 'test' });
    expect(store.decide()).toBe('v3');
    expect(store.arm()).toBe('v3');
    expect(kv.getString(DECIDED_ARM_KEY)).toBe('v3');
    expect(announced).toEqual(['v3']);
  });

  test('no flag in time is v3, and is kept: a flag that loads later changes nothing', () => {
    const kv = createMemoryKv();
    let flag: string | boolean | null = null;
    const store = createArmStore({ kv, env: undefined, flag: () => flag, announce: () => undefined });
    expect(store.decide()).toBe('v3');
    flag = false;
    expect(store.decide()).toBe('v3');
    expect(store.arm()).toBe('v3');
  });

  test('the kill switch thrown before the decision is classic', () => {
    const { store } = make({ flag: false });
    expect(store.decide()).toBe('classic');
  });

  test('a decision survives a relaunch, and the flag is not read again', () => {
    const first = make({ flag: true });
    first.store.decide();
    const kv = first.kv;
    let reads = 0;
    const announced: OnboardingArm[] = [];
    const next = createArmStore({
      kv,
      env: undefined,
      flag: () => {
        reads += 1;
        return false;
      },
      announce: (arm) => announced.push(arm),
    });
    expect(next.arm()).toBe('v3');
    expect(next.decide()).toBe('v3');
    expect(reads).toBe(0);
    // Announced again in the new run, so the super property is there.
    expect(announced).toEqual(['v3']);
  });

  test('somebody already inside the classic flow stays classic, unexposed', () => {
    const { store, flagReads } = make({ flag: true });
    expect(store.decide({ classicInProgress: true })).toBe('classic');
    expect(store.arm()).toBe('classic');
    expect(flagReads()).toBe(0);
  });

  test('a forced arm wins over the decision and the flag', () => {
    const { kv, store, flagReads } = make({ flag: true });
    store.decide();
    store.force('classic');
    expect(store.arm()).toBe('classic');
    expect(store.decide()).toBe('classic');
    // The decision underneath is untouched, and comes back with the forcing gone.
    expect(kv.getString(DECIDED_ARM_KEY)).toBe('v3');
    store.force(null);
    expect(kv.getString(FORCED_ARM_KEY)).toBeUndefined();
    expect(store.arm()).toBe('v3');
    expect(flagReads()).toBe(1);
  });

  test('forcing before any decision needs no flag and leaves nothing decided', () => {
    const { kv, store, flagReads, announced } = make({ flag: false });
    store.force('v3');
    expect(store.arm()).toBe('v3');
    expect(store.decide()).toBe('v3');
    expect(flagReads()).toBe(0);
    expect(kv.getString(DECIDED_ARM_KEY)).toBeUndefined();
    expect(announced).toEqual(['v3']);
  });

  test('the env forces too, under the phone\'s own forcing', () => {
    const on = make({ flag: false, env: '1' });
    expect(on.store.arm()).toBe('v3');
    expect(on.store.decide()).toBe('v3');
    expect(on.flagReads()).toBe(0);
    on.store.force('classic');
    expect(on.store.arm()).toBe('classic');

    const off = make({ flag: true, env: '0' });
    expect(off.store.decide()).toBe('classic');
  });

  test('a stored value that is not an arm is nothing', () => {
    const { kv, store } = make({ flag: false });
    kv.set(FORCED_ARM_KEY, 'v4');
    kv.set(DECIDED_ARM_KEY, 'yes');
    expect(store.arm()).toBeNull();
    expect(store.decide()).toBe('classic');
  });

  test('each arm is announced once per run, and a change of arm is announced', () => {
    const { store, announced } = make({ flag: true });
    store.decide();
    store.decide();
    store.force('v3');
    expect(announced).toEqual(['v3']);
    store.force('classic');
    expect(announced).toEqual(['v3', 'classic']);
  });

  test('subscribers hear a decision and a forcing', () => {
    const { store } = make({ flag: true });
    let calls = 0;
    const off = store.subscribe(() => {
      calls += 1;
    });
    store.decide();
    store.force('classic');
    off();
    store.force(null);
    expect(calls).toBe(2);
  });
});
