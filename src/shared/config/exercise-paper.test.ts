import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { EXERCISE_PAPER } from './exercise-paper';

/** The ids of `EXERCISE_PHOTOS`, read from its source: the module itself requires the drawings. */
function drawnIds(): string[] {
  const source = readFileSync(join(import.meta.dir, 'exercise-photos.ts'), 'utf8');
  const block = source.slice(source.indexOf('export const EXERCISE_PHOTOS'), source.indexOf('export function stepsFor'));
  return [...block.matchAll(/^ {2}(\w+): \[/gm)].map((match) => match[1]);
}

describe('exercise paper', () => {
  test('every drawn exercise has its paper colour', () => {
    const ids = drawnIds();
    expect(ids.length).toBeGreaterThan(20);
    for (const id of ids) expect(EXERCISE_PAPER[id]).toMatch(/^#[0-9A-F]{6}$/);
  });
});
