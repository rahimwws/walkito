#!/usr/bin/env node
/**
 * Brings the exercise step photos into the app, and writes the map the app
 * reads them through.
 *
 *   node scripts/exercise-photos.mjs                 # from ~/.capy/work/walk30/photos
 *   node scripts/exercise-photos.mjs --from <dir>    # from another folder
 *   node scripts/exercise-photos.mjs --check         # change nothing, say what would
 *
 * The folder holds `manifest.json` and one WebP per step:
 *
 *   { exercises: { <id>: { steps: [ { file, role, cue_en, source, overlay,
 *       anatomy_ok, note } ] } },
 *     routines: { <routine id>: <path of a still> },
 *     hidden: [ { id, why } ], physio_check: [...], status }
 *
 * `file` and a routine's path are read relative to the folder (an absolute
 * path is taken as it is); a step whose `file` is not there is looked for at
 * `<id>/<n>.webp`.
 *
 * It writes
 *   assets/exercise-photos/<id>-<n>.webp   one per step, nothing else kept there
 *   assets/quick/<routine>.webp            the routine cards' bright stills
 *   src/shared/config/exercise-photos.ts   the photographs and their overlays, what
 *                                          the player, the move sheet, the library
 *                                          and the routines read
 *   src/shared/config/photographed.ts      only the ids, with no images, so the plan
 *                                          engine and its tests can read them
 *
 * An exercise reaches the app only when it has photos, is not in `hidden`, and
 * none of its steps has `anatomy_ok: false`. That set is what the plan engine
 * may schedule: a move without photos is never offered.
 *
 * Overlay numbers are fractions of the photo: `x` and `y` of its width and
 * height, `length` and `r` of its width, `angle_deg` the way the arrow points
 * (0 is to the right, 90 is down).
 *
 * The cue under each photo is not here: it is `exercises.<key>.step<n>` in the
 * catalogue, in seven languages, written from the manifest's `cue_en`.
 *
 * Re-run it whenever the folder changes; it is idempotent.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
};

const FROM = resolve((option('--from') ?? join(homedir(), '.capy/work/walk30/photos')).replace(/^~/, homedir()));
const CHECK = args.includes('--check');
const PHOTO_DIR = join(ROOT, 'assets/exercise-photos');
const QUICK_DIR = join(ROOT, 'assets/quick');
const OUT = join(ROOT, 'src/shared/config/exercise-photos.ts');
const OUT_IDS = join(ROOT, 'src/shared/config/photographed.ts');
const ROLES = new Set(['start', 'move', 'hold', 'end', 'other_side']);

const manifestPath = join(FROM, 'manifest.json');
if (!existsSync(manifestPath)) {
  console.error(`No manifest.json in ${FROM}`);
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (manifest.status !== 'final') console.warn(`! manifest status is "${manifest.status ?? 'missing'}", not "final"`);

const hidden = new Set((manifest.hidden ?? []).map((entry) => (typeof entry === 'string' ? entry : entry.id)));

const camel = (id) => id.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
const fromFolder = (path) => (isAbsolute(path) ? path : join(FROM, path));
const round = (n) => Math.round(n * 1000) / 1000;

function overlayOf(raw, label) {
  if (raw == null) return null;
  const num = (key) => {
    const value = Number(raw[key]);
    if (!Number.isFinite(value)) throw new Error(`${label}: overlay.${key} is not a number`);
    return round(value);
  };
  if (raw.type === 'arrow') return { type: 'arrow', x: num('x'), y: num('y'), angle: num('angle_deg'), length: num('length') };
  if (raw.type === 'glow') return { type: 'glow', x: num('x'), y: num('y'), r: num('r') };
  throw new Error(`${label}: unknown overlay type "${raw.type}"`);
}

const shipped = [];
const left = [];
const copies = [];
let bytes = 0;

for (const [id, entry] of Object.entries(manifest.exercises ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
  if (hidden.has(id)) {
    left.push(`${id}: hidden`);
    continue;
  }
  const steps = entry.steps ?? [];
  if (steps.length === 0) {
    left.push(`${id}: no steps`);
    continue;
  }
  if (steps.some((step) => step.anatomy_ok === false)) {
    left.push(`${id}: a step failed the anatomy check`);
    continue;
  }
  const rows = [];
  let missing = false;
  steps.forEach((step, index) => {
    const n = index + 1;
    const source = [step.file, `${id}/${n}.webp`]
      .filter(Boolean)
      .map(fromFolder)
      .find((path) => existsSync(path));
    if (source == null) {
      missing = true;
      return;
    }
    rows.push({ n, role: ROLES.has(step.role) ? step.role : 'move', overlay: overlayOf(step.overlay, `${id} step ${n}`), source });
  });
  if (missing) {
    left.push(`${id}: a photo file is missing`);
    continue;
  }
  if (rows.length < 2) console.warn(`! ${id} has ${rows.length} photo; a card wants a start and an end`);
  shipped.push({ id, rows });
  for (const row of rows) copies.push({ from: row.source, to: join(PHOTO_DIR, `${id}-${row.n}.webp`) });
}

const routines = [];
for (const [id, path] of Object.entries(manifest.routines ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
  const source = fromFolder(path);
  if (!existsSync(source)) {
    left.push(`routine ${id}: ${path} is missing`);
    continue;
  }
  routines.push(id);
  copies.push({ from: source, to: join(QUICK_DIR, `${id}.webp`) });
}

const wanted = new Set(copies.map((copy) => copy.to));
const stale = existsSync(PHOTO_DIR)
  ? readdirSync(PHOTO_DIR)
      .map((f) => join(PHOTO_DIR, f))
      .filter((f) => !wanted.has(f))
  : [];
for (const copy of copies) bytes += statSync(copy.from).size;

const quote = (value) => `'${value}'`;
const lines = [
  `import type { ImageSourcePropType } from 'react-native';`,
  '',
  `import type { Key } from '@/shared/lib/i18n';`,
  '',
  '/**',
  " * GENERATED by `scripts/exercise-photos.mjs` from the photo folder's manifest. Do not edit",
  ' * by hand: run the script again.',
  ' *',
  ' * The numbered step photos of every exercise that has them. An exercise that is',
  ' * not here is not offered anywhere: the plan engine never schedules it, and the',
  ' * library, the routines and the plan hide it.',
  ' */',
  '',
  `export type StepRole = 'start' | 'move' | 'hold' | 'end' | 'other_side';`,
  '',
  '/**',
  ' * Drawn over a photo by the app, in fractions of the photo: `x`, `y` of its width and',
  ' * height; `length`, `r` of its width; `angle` in degrees, 0 to the right and 90 down.',
  ' */',
  'export type StepOverlay =',
  `  | { type: 'arrow'; x: number; y: number; angle: number; length: number }`,
  `  | { type: 'glow'; x: number; y: number; r: number };`,
  '',
  'export type ExerciseStepKey = Extract<Key, `exercises.${string}.step${number}`>;',
  '',
  'export type ExerciseStep = {',
  '  image: ImageSourcePropType;',
  '  role: StepRole;',
  '  overlay: StepOverlay | null;',
  '  /** The short line under the photo, from the catalogue. */',
  '  cueKey: ExerciseStepKey;',
  '};',
  '',
  'export const EXERCISE_PHOTOS: Readonly<Record<string, readonly ExerciseStep[]>> = {',
];
for (const { id, rows } of shipped) {
  lines.push(`  ${id}: [`);
  for (const row of rows) {
    const overlay =
      row.overlay == null
        ? 'null'
        : '{ ' + Object.entries(row.overlay).map(([k, v]) => `${k}: ${typeof v === 'string' ? quote(v) : v}`).join(', ') + ' }';
    lines.push(
      `    { image: require('@assets/exercise-photos/${id}-${row.n}.webp'), role: ${quote(row.role)}, overlay: ${overlay}, cueKey: 'exercises.${camel(id)}.step${row.n}' },`,
    );
  }
  lines.push('  ],');
}
lines.push('};', '');
lines.push('/** An exercise\'s numbered steps, or null. */');
lines.push('export function stepsFor(exerciseId: string): readonly ExerciseStep[] | null {');
lines.push('  return EXERCISE_PHOTOS[exerciseId] ?? null;');
lines.push('}', '');
lines.push("/** The bright still on each routine's card, by routine id. A routine without one keeps its photograph. */");
lines.push('export const ROUTINE_STILLS: Readonly<Record<string, ImageSourcePropType>> = {');
for (const id of routines) lines.push(`  ${id}: require('@assets/quick/${id}.webp'),`);
lines.push('};', '');

console.log(
  `${shipped.length} exercises, ${shipped.reduce((n, s) => n + s.rows.length, 0)} step photos, ${routines.length} routine stills, ${(bytes / 1024).toFixed(0)} KB`,
);
for (const note of left) console.log(`  left out: ${note}`);
if (stale.length > 0) console.log(`  removing ${stale.length} stale file(s) from assets/exercise-photos`);

if (!CHECK) {
  mkdirSync(PHOTO_DIR, { recursive: true });
  mkdirSync(QUICK_DIR, { recursive: true });
  for (const file of stale) rmSync(file);
  for (const copy of copies) copyFileSync(copy.from, copy.to);
  writeFileSync(OUT, lines.join('\n'));
  writeFileSync(
    OUT_IDS,
    [
      '/**',
      " * GENERATED by `scripts/exercise-photos.mjs`. Do not edit by hand: run the script again.",
      ' *',
      ' * The ids of the exercises that have step photographs, on their own so the plan',
      ' * engine can read them without loading any image.',
      ' */',
      'export const PHOTOGRAPHED_IDS: readonly string[] = [',
      ...shipped.map(({ id }) => `  ${quote(id)},`),
      '];',
      '',
    ].join('\n'),
  );
  console.log(`wrote ${OUT.replace(ROOT + '/', '')}`);
}
