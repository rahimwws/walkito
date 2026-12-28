import { test } from 'bun:test';

test('v4 widget follows Home through game time, midnight, flexible days, clearance, free and finished sessions and reset', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/programme-widget.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
});
