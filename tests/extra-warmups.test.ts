import { test } from 'bun:test';

test('extra warm-ups use the grid and player without joining the programme', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/extra-warmups.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
});
