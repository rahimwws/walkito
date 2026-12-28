import { test } from 'bun:test';

for (const scenario of ['after deletion', 'permission before completion', 'build 96']) {
  test(`notification window: ${scenario}`, () => {
    const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/onboarding-reminders.ts', scenario]);
    if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  });
}
