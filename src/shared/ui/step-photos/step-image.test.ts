import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(import.meta.dir, '..', '..', '..');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return path.endsWith('.tsx') ? [path] : [];
  });
}

/**
 * An `Image` held only by `StyleSheet.absoluteFill` with `resizeMode="contain"`
 * draws at its natural pixel size on iOS (RN 0.88): a step photograph of 1080
 * points in a 326-point frame shows a corner of itself, four times too big.
 * Every photograph that is fitted whole is given its width and height.
 */
describe('fitted photographs', () => {
  test('no Image combines resizeMode="contain" with StyleSheet.absoluteFill', () => {
    const offenders = sources(SRC).filter((file) =>
      [...readFileSync(file, 'utf8').matchAll(/<Image\b[^>]*?\/?>/gs)].some(
        ([tag]) => tag.includes('resizeMode="contain"') && tag.includes('absoluteFill'),
      ),
    );
    expect(offenders).toEqual([]);
  });
});
