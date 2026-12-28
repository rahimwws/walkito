import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageSize } from 'image-size';

const args = process.argv.slice(2);
const input = args.find((arg) => !arg.startsWith('--'));
if (!input || args.some((arg) => arg !== input && arg !== '--check')) {
  throw new Error('Usage: node scripts/import-exercise-art.mjs <folder containing manifest.json> [--check]');
}
const from = resolve(input);
const root = fileURLToPath(new URL('../', import.meta.url));
const destination = join(root, 'assets/exercise-art');
const catalogue = join(root, 'src/shared/config/exercise-photos.ts');
const motion = JSON.parse(readFileSync(join(root, 'src/shared/lib/exercise-motion/exercise-motion.json'), 'utf8'));
const original = readFileSync(catalogue, 'utf8');
const { items } = JSON.parse(readFileSync(join(from, 'manifest.json'), 'utf8'));
const batches = new Map();
const reviewedSides = new Map([
  ['calf_stretch_straight-2', { sha256: '2999983ff65c7a3475190972b7fe05657d0fe3be47c94c67377b635bb8ff4e8e', side: 'left' }],
  ['calf_stretch_straight-3', { sha256: '06d837b76029758ff3883f1073c2b6b53c324f0a229bd16df0007ff7c46bcbc3', side: 'left' }],
  ['fascia_stretch-1', { sha256: '28571150636252a346311910c93c58b4e443819b8ae2e754dc42ef81d2379422', side: 'left' }],
  ['fascia_stretch-2', { sha256: '61451d9dd9bb47d547795e994c93fb89e15e8c45d3fb9429bd726bfaeab65385', side: 'left' }],
  ['fascia_stretch-3', { sha256: '41c2a09750b59c39160591a4c7d4046af4f9f7f5795972cb62b30c0afc1b2aaa', side: 'left' }],
  ['single_leg_hold-2', { sha256: '209282ae7179d1f972f068fe7867c637f0ef6a7d4f28098046f7b5f4f8af9521', side: 'left' }],
  ['single_leg_hold-3', { sha256: 'be609f2c68969670ad397095e57e0b6b8d9417af1ed387cc5493f7d081b0d4a4', side: 'left' }],
  ['step_down-1', { sha256: '73c0c7cd672e94c8eff673029672ac04a7e6628e0599a53b2f4fdfbb1dcd6ae2', side: 'both' }],
  ['step_down-2', { sha256: '9acd5ef9ba9668f31c26cd0dd7bcacb95f82eb18e1df3a150eb348fa55bceb72', side: 'left' }],
  ['step_down-3', { sha256: '63096a445b7bafccd64e0c7e996601ed4531ec6f2f19731b270e4f0208ba9ddd', side: 'left' }],
]);

for (const [key, item] of Object.entries(items)) {
  if (item.accepted === false) continue;
  const { id, step, file, source_photo: photo, drawn_side: drawnSide, side_confidence: sideConfidence } = item;
  const name = `${key}.webp`;
  if (!/^[a-z][a-z0-9_]*$/.test(id) || !Number.isInteger(step) || step < 1 ||
      key !== `${id}-${step}` || basename(file) !== name || photo.split(' ')[0] !== `assets/exercise-photos/${name}`) {
    throw new Error(`Mismatched step or source photo: ${key}`);
  }
  if (!['left', 'right', 'both', 'none'].includes(drawnSide) || !['high', 'medium', 'low'].includes(sideConfidence)) {
    throw new Error(`Invalid side or confidence: ${key}`);
  }
  const data = readFileSync(join(from, name));
  const { type, width, height } = imageSize(data);
  if (type !== 'webp' || width !== 1080 || height !== 810 ||
      (data.toString('ascii', 12, 16) === 'VP8X' && (data[20] & 2) !== 0)) {
    throw new Error(`${name} must be a still 1080x810 WebP`);
  }
  const sha256 = createHash('sha256').update(data).digest('hex');
  if (sha256 === motion.exercises[id]?.steps[step - 1]?.photoSha256) {
    throw new Error(`Refusing to register the original photograph: ${name}`);
  }
  if (!batches.has(id)) batches.set(id, new Map());
  if (item.sha256 != null && item.sha256 !== sha256) throw new Error(`Unreviewed replacement: ${name}`);
  const reviewed = reviewedSides.get(key);
  const side = sideConfidence === 'low' && reviewed?.sha256 === sha256 ? reviewed.side : drawnSide;
  batches.get(id).set(step, { name, data, sha256, drawnSide: side, sideConfidence });
}

const writes = [];
let registered = 0;
const updated = original.replace(/^  (\w+): \[\n((?:    \{ image: .*\n)+)  \],/gm, (block, id, body) => {
  const steps = batches.get(id);
  if (!steps) return block;
  batches.delete(id);
  const rows = body.trimEnd().split('\n');
  if ([...steps.keys()].some((n) => n > rows.length)) throw new Error(`Unexpected step for ${id}`);
  if (steps.size !== rows.length) {
    console.log(`Skipping incomplete set: ${id} (${steps.size}/${rows.length})`);
    return block;
  }
  const lines = rows.map((row, i) => {
    const { name, data, sha256, drawnSide, sideConfidence } = steps.get(i + 1);
    const path = join(destination, name);
    const reference = `require('@assets/exercise-art/${name}')`;
    const fields = row.match(/^    \{ image: ([^,]+), (?:sha256: '[a-f0-9]{64}', )?(?:drawnSide: '\w+', sideConfidence: '\w+', )?(?:registrationPending: true, )?(role: .*)$/);
    if (!fields || !row.includes(`.step${i + 1}'`) || (fields[1] !== 'null' && fields[1] !== reference)) {
      throw new Error(`Check the cue and asset mapping for ${name}`);
    }
    if (!existsSync(path) || !readFileSync(path).equals(data)) writes.push({ path, data });
    registered++;
    return `    { image: ${reference}, sha256: '${sha256}', drawnSide: '${drawnSide}', sideConfidence: '${sideConfidence}', ${fields[2]}`;
  });
  return block.replace(body, `${lines.join('\n')}\n`);
});
if (batches.size) throw new Error(`Unknown exercises: ${[...batches.keys()].join(', ')}`);

console.log(`${registered} verified steps; ${writes.length} image changes; catalogue ${updated === original ? 'unchanged' : 'changed'}`);
if (args.includes('--check')) {
  if (writes.length || updated !== original) process.exitCode = 1;
} else {
  if (writes.length) mkdirSync(destination, { recursive: true });
  for (const { path, data } of writes) writeFileSync(path, data);
  if (updated !== original) writeFileSync(catalogue, updated);
}
