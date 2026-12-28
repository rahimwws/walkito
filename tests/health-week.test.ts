import { expect, test } from 'bun:test';

import { showOnFeet } from '@/pages/progress/model/on-feet-visibility';
import { recoveryForHealth } from '@/widgets/session-player/model/health-session';

test('only people on their feet at work see the invitation, never on unsupported devices', () => {
  for (const job of ['cafe', 'hospital', 'shop', 'site'] as const) {
    expect(showOnFeet(job, 'never')).toBe(true);
    expect(showOnFeet(job, null)).toBe(false);
  }
  for (const job of ['home', null, undefined] as const) {
    expect(showOnFeet(job, 'never')).toBe(false);
    expect(showOnFeet(job, 'current')).toBe(true);
    expect(showOnFeet(job, 'outdated')).toBe(true);
    expect(showOnFeet(job, null)).toBe(false);
  }
});

test('work and sport count as workouts; morning and relief are mindful time', () => {
  for (const id of ['strength', 'strength_start', 'balance', 'foot_balance', 'at_work',
    'pre_run', 'pre_run_calm', 'pre_gym', 'pre_tennis', 'pre_football', 'pre_basketball']) {
    expect(recoveryForHealth(id, 'recovery')).toBe(false);
  }
  for (const id of ['after_shift', 'morning', 'first_steps', 'flare', 'aching', 'post_run', 'massage']) {
    expect(recoveryForHealth(id, 'mobility')).toBe(true);
  }
  expect(recoveryForHealth(undefined, 'mobility', 'Recovery')).toBe(true);
  expect(recoveryForHealth(undefined, 'recovery', 'Fitness')).toBe(false);
  expect(recoveryForHealth(undefined, 'recovery')).toBe(true);
  expect(recoveryForHealth(undefined, 'strength')).toBe(false);
});

test('HealthKit and Health Connect request minimal access and write each session once', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/health-week.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
});
