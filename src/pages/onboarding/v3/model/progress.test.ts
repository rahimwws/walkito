import { beforeEach, describe, expect, test } from 'bun:test';

import { kv } from '@/shared/lib/storage';

import { loadProgress, saveProgress } from '../../model/progress';
import { clearV3Progress, loadV3Progress, saveV3Progress } from './progress';

const DAY = 86_400_000;

beforeEach(() => {
  clearV3Progress();
  kv.remove('onboarding/progress');
});

describe('the v3 flow\'s saved place', () => {
  test('comes back as it was kept', () => {
    saveV3Progress({ step: 'side', answers: { role: ['walking'], morningPain: '6' } });
    expect(loadV3Progress()).toEqual({ step: 'side', answers: { role: ['walking'], morningPain: '6' } });
  });

  test('is gone after two weeks, and once cleared', () => {
    saveV3Progress({ step: 'side', answers: {} }, 0);
    expect(loadV3Progress(13 * DAY)).not.toBeNull();
    expect(loadV3Progress(15 * DAY)).toBeNull();
    saveV3Progress({ step: 'side', answers: {} });
    clearV3Progress();
    expect(loadV3Progress()).toBeNull();
  });

  test('drops what is not an answer, and anything it did not write', () => {
    kv.set('onboarding/v3/progress', JSON.stringify({ step: 'side', at: Date.now(), answers: { role: ['walking'], odd: 4, mixed: ['a', 1] } }));
    expect(loadV3Progress()?.answers).toEqual({ role: ['walking'] });
    kv.set('onboarding/v3/progress', 'not json');
    expect(loadV3Progress()).toBeNull();
  });

  test('is not the classic flow\'s: neither reads the other', () => {
    saveV3Progress({ step: 'side', answers: {} });
    expect(loadProgress()).toBeNull();
    clearV3Progress();
    saveProgress({ step: 'role', answers: {}, reminder: null });
    expect(loadV3Progress()).toBeNull();
  });
});
