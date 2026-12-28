import { test } from 'bun:test';

test('one programme follow-up at a time, from four finished days or three marked days', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/programme-followup.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
});
