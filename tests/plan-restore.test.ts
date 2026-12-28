import { test } from 'bun:test';

for (const scenario of [
  'morning', 'no answer', 'late start', 'after fall', 'high pain', 'legacy', 'new', 'offline', 'failed read',
  'session', 'home mark', 'edit during restore',
]) {
  test(`plan restore: ${scenario}`, () => {
    const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/plan-restore.ts', scenario]);
    if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  });
}
