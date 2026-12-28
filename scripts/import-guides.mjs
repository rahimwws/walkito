import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
if (!source) throw new Error('Usage: node scripts/import-guides.mjs <folder containing index.json and the drawn guides>');
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'assets/exercise-guides');
const registry = join(root, 'src/shared/ui/exercise-guide/sources.ts');
const catalogue = join(root, 'src/shared/config/exercise-photos.ts');
let drawings = readFileSync(catalogue, 'utf8');
const index = JSON.parse(readFileSync(join(source, 'index.json'), 'utf8'));
const guides = {};
const corrected = new Set(['short_foot_seated', 'short_foot_double', 'short_foot_single', 'big_toe_lift',
  'band_inversion', 'heel_raise_towel', 'hip_abduction', 'toe_spread', 'calf_stretch_bent', 'ankle_rocks']);
const fallbackFrames = {
  balance_pillow: 45, breathing_reset: 110, calf_stretch_straight: 60,
  heel_drop_straight: 70, heel_raise_double: 31, heel_raise_plain: 45,
  heel_raise_seated: 36, knee_to_wall: 33, pogo_hops: 11, retest_calf_raise: 16,
  single_leg_hold: 40, sole_massage: 55, step_down: 49, tibialis_raise: 27, towel_scrunch: 28,
};
const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const run = (command, ...args) => execFileSync(command, args, { encoding: 'utf8' });
const ffmpeg = (...args) => run('ffmpeg', '-v', 'error', '-y', '-threads', '1', '-filter_threads', '1', ...args);
const temp = mkdtempSync(join(tmpdir(), 'walkito-guides-'));

function check(id, guide) {
  if (!/^[a-z][a-z0-9_]+$/.test(id) || !drawings.includes(`  ${id}: [`)) {
    throw new Error(`Unknown illustrated exercise: ${id}`);
  }
  const { frames, fps, opening, loop, top, steps, background, stay, after } = guide;
  const frame = n => Number.isInteger(n) && n >= 0 && n < frames;
  const span = a => Array.isArray(a) && a.length === 2 && a.every(frame) && a[0] <= a[1];
  if (!Number.isInteger(frames) || fps !== 30 || !span(loop) || loop[1] !== frames - 1 ||
      !(opening === null ? loop[0] === 0 : span(opening) && opening[0] === 0 && opening[1] + 1 === loop[0]) ||
      !span(top) || top[0] < loop[0] || !Array.isArray(steps) || steps.length !== 3 ||
      !steps.every(frame) || !/^#[0-9a-f]{6}$/i.test(background) ||
      !['left', 'right', 'both', 'none'].includes(guide.side) ||
      typeof stay !== 'boolean' || !['back', 'cycle', 'cut'].includes(after)) {
    throw new Error(`Invalid timing or artwork metadata for ${id}`);
  }
  const file = join(source, id, 'guide.mp4');
  if (digest(file) !== index[id].sha256) throw new Error(`Wrong master for ${id}`);
  const { streams } = JSON.parse(run('ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file));
  const [video] = streams;
  if (streams.length !== 1 || video.codec_type !== 'video' || video.width !== 960 || video.height !== 720 ||
      video.avg_frame_rate !== `${fps}/1` || Number(video.nb_frames) !== frames) {
    throw new Error(`Expected ${frames} silent 960x720 frames at ${fps} fps for ${id}`);
  }
  return file;
}

function edge(file, { frames, background }) {
  const columns = execFileSync('ffmpeg', [
    '-v', 'error', '-threads', '1', '-filter_threads', '1', '-i', file,
    '-vf', 'format=rgb24,split[l][r];[l]crop=1:ih:0:0[a];[r]crop=1:ih:iw-1:0[b];[a][b]hstack',
    '-threads', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-',
  ], { maxBuffer: frames * 720 * 6 });
  const paper = background.slice(1).match(/../g).map(hex => parseInt(hex, 16));
  function touches(offset) {
    let run = 0;
    for (let i = offset; i < columns.length; i += 6) {
      if (i % (720 * 6) === offset) run = 0;
      const ink = paper.some((channel, c) => Math.abs(columns[i + c] - channel) > 14);
      run = ink ? run + 1 : 0;
      if (run >= 8) return true;
    }
    return false;
  }
  const left = touches(0);
  const right = touches(3);
  return left && right ? 'both' : left ? 'left' : right ? 'right' : 'neither';
}

function encode(id, guide) {
  const file = check(id, guide);
  const { loop, top, steps } = guide;
  const anchor = edge(file, guide);
  const keys = [...new Set([loop[0], top[0], top[1] + 1, ...steps].filter(Boolean))];
  const movie = join(temp, `${id}.mp4`);
  const poster = join(temp, `${id}.webp`);
  const first = join(temp, `${id}-start.webp`);
  for (const [width, crf] of [[960, 19], [896, 21], [800, 22], [768, 23], [720, 24], [640, 25]]) {
    ffmpeg('-i', file, '-an', '-map_metadata', '-1', '-vf', `scale=${width}:-2:flags=lanczos`,
      '-c:v', 'libx264', '-threads', '2', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p',
      '-force_key_frames', `expr:${keys.map(n => `eq(n,${n})`).join('+')}`, '-movflags', '+faststart', movie);
    ffmpeg('-i', movie, '-vf', `select=eq(n\\,${top[0]})`, '-frames:v', '1', join(temp, 'top.png'));
    run('cwebp', '-quiet', '-q', '90', join(temp, 'top.png'), '-o', poster);
    ffmpeg('-i', movie, '-frames:v', '1', join(temp, 'start.png'));
    run('cwebp', '-quiet', '-q', '90', join(temp, 'start.png'), '-o', first);
    const bytes = statSync(movie).size + statSync(poster).size + statSync(first).size;
    if (bytes <= 400000) {
      console.log(`${id}: ${width}px, CRF ${crf}, ${bytes} bytes including Reduce Motion, ${anchor}`);
      return { bytes, anchor };
    }
  }
  throw new Error(`${id} needs a compression review before import`);
}

try {
  const ids = Object.keys(index).sort();
  if (!ids.length) throw new Error('Empty guide manifest');
  const metadata = {};
  let total = 0;
  for (const id of ids) {
    guides[id] = JSON.parse(readFileSync(join(source, id, 'guide.json'), 'utf8'));
    metadata[id] = encode(id, guides[id]);
    total += metadata[id].bytes;
  }
  mkdirSync(output, { recursive: true });
  const rows = ids.map(id => {
    for (const ext of ['mp4', 'webp']) copyFileSync(join(temp, `${id}.${ext}`), join(output, `${id}.${ext}`));
    copyFileSync(join(temp, `${id}-start.webp`), join(output, `${id}-start.webp`));
    if (corrected.has(id) || Object.hasOwn(fallbackFrames, id)) {
      const { steps, side, top } = guides[id];
      const middle = fallbackFrames[id] ?? (id === 'toe_spread' ? 58 : id === 'ankle_rocks' ? 28 : steps[1]);
      if (steps[0] !== 0 || middle >= top[0] || (corrected.has(id) && steps[2] !== (id === 'toe_spread' ? 50 : top[0]))) {
        throw new Error(`Check corrected stills for ${id}`);
      }
      const first = id === 'heel_drop_straight' ? '-raised' : '-start';
      const stills = new Map([['-middle', middle]]);
      if (first === '-raised') stills.set(first, 45);
      for (const [suffix, frame] of stills) {
        const movie = corrected.has(id) ? join(source, id, 'guide.mp4') : join(output, `${id}.mp4`);
        ffmpeg('-i', movie, '-vf', `select=eq(n\\,${frame})`, '-frames:v', '1', join(temp, 'still.png'));
        run('cwebp', '-quiet', '-q', '92', join(temp, 'still.png'), '-o', join(output, `${id}${suffix}.webp`));
      }
      let n = 0;
      drawings = drawings.replace(new RegExp(`image: require\\('@assets/(?:exercise-art|exercise-guides)/${id}(?:-[123]|-start|-raised|-middle)?\\.webp'\\), sha256: '[a-f0-9]+', drawnSide: '\\w+', sideConfidence: '\\w+'`, 'g'), () => {
        const name = `${id}${[first, '-middle', ''][n++]}.webp`;
        return `image: require('@assets/exercise-guides/${name}'), sha256: '${digest(join(output, name))}', drawnSide: '${side}', sideConfidence: 'high'`;
      });
      if (n !== 3) throw new Error(`Missing stills for ${id}`);
    }
    return `  ${id}: {\n    video: require('@assets/exercise-guides/${id}.mp4'),\n` +
      `    first: require('@assets/exercise-guides/${id}-start.webp'),\n` +
      `    poster: require('@assets/exercise-guides/${id}.webp'),\n    edge: '${metadata[id].anchor}',\n    timing: ${JSON.stringify(guides[id])},\n  },`;
  });
  writeFileSync(catalogue, drawings);
  writeFileSync(registry, `import type { Guide } from './timing';\n\nexport const guides: Readonly<Record<string, Guide>> = {\n${rows.join('\n')}\n};\n`);
  console.log(`${ids.length} guides, ${total} bytes`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
