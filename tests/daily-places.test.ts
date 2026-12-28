import { test } from 'bun:test';

test('daily places soften two local days without changing the programme, schedule or growth', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/daily-places.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
});
