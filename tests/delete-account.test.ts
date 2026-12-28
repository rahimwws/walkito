import { test } from 'bun:test';

for (const scenario of ['deleted', 'local-only', 'reload-refused']) {
  test(`delete account: ${scenario} clears reminders and blocks sync until the sheet is gone`, () => {
    const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/delete-account.ts', scenario]);
    if (run.exitCode !== 0) throw new Error(run.stderr.toString());
  });
}
