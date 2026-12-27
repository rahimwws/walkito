import { expect, test } from 'bun:test';

test('locked plans remember only the current tap and track catalogue IDs, never titles or symptoms', () => {
  const run = Bun.spawnSync([process.execPath, 'tests/locked-plans.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  expect(run.exitCode).toBe(0);
});
