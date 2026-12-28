import { test } from 'bun:test';

test('four-week recount: build 97, safety, access, postponement, pain and unchanged training loads', () => {
  const run = Bun.spawnSync([process.execPath, '--preload', './tests/setup.ts', 'tests/programme-recount.ts']);
  if (run.exitCode !== 0) throw new Error(run.stderr.toString());
});
