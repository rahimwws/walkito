import { expect, test } from 'bun:test';

test('free and library hosts file once before dismissal, rate the filed record and ask on 1 and 3', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/closing-hosts.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  expect(run.exitCode).toBe(0);
});

test('iOS player hosts wait for onShow before styling the clock and restore the tab after dismissal', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/player-status.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  expect(run.exitCode).toBe(0);
});
