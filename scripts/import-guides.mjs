import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
if (!source) throw new Error('Usage: node scripts/import-guides.mjs <folder containing guides.json and the masters>');
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'assets/exercise-guides');
const registry = join(root, 'src/shared/ui/exercise-guide/sources.ts');
const drawings = readFileSync(join(root, 'src/shared/config/exercise-photos.ts'), 'utf8');
const guides = JSON.parse(readFileSync(join(source, 'guides.json'), 'utf8'));
const run = (command, ...args) => execFileSync(command, args, { encoding: 'utf8' });
const ffmpeg = (...args) => run('ffmpeg', '-v', 'error', '-y', '-threads', '1', '-filter_threads', '1', ...args);
const temp = mkdtempSync(join(tmpdir(), 'walkito-guides-'));

function check(id, guide) {
  if (!/^[a-z][a-z0-9_]+$/.test(id) || !drawings.includes(`exercise-art/${id}-1.webp`)) {
    throw new Error(`Unknown illustrated exercise: ${id}`);
  }
  const { frames, fps, opening, loop, top, steps, background, stay, after } = guide;
  const frame = n => Number.isInteger(n) && n >= 0 && n < frames;
  const span = a => Array.isArray(a) && a.length === 2 && a.every(frame) && a[0] <= a[1];
  if (!Number.isInteger(frames) || fps !== 30 || !span(loop) || loop[1] !== frames - 1 ||
      !(opening === null ? loop[0] === 0 : span(opening) && opening[0] === 0 && opening[1] + 1 === loop[0]) ||
      !span(top) || top[0] < loop[0] || !Array.isArray(steps) || steps.length !== 3 ||
      !steps.every(n => n === null || frame(n)) || !/^#[0-9a-f]{6}$/i.test(background) ||
      typeof stay !== 'boolean' || !['back', 'cycle', 'cut'].includes(after)) {
    throw new Error(`Invalid timing or artwork metadata for ${id}`);
  }
  const file = join(source, `${id}.mp4`);
  const { streams } = JSON.parse(run('ffprobe', '-v', 'error', '-show_streams', '-of', 'json', file));
  const [video] = streams;
  if (streams.length !== 1 || video.codec_type !== 'video' || video.width !== 960 || video.height !== 720 ||
      video.avg_frame_rate !== `${fps}/1` || Number(video.nb_frames) !== frames) {
    throw new Error(`Expected ${frames} silent 960x720 frames at ${fps} fps for ${id}`);
  }
  return file;
}

function encode(id, guide) {
  const file = check(id, guide);
  const { loop, top, steps } = guide;
  const keys = [...new Set([loop[0], top[0], top[1] + 1, ...steps].filter(Boolean))];
  const movie = join(temp, `${id}.mp4`);
  const poster = join(temp, `${id}.webp`);
  const first = join(temp, `${id}-start.webp`);
  for (const [width, crf] of [[800, 23], [768, 24], [720, 25], [640, 26]]) {
    ffmpeg('-i', file, '-an', '-map_metadata', '-1', '-vf', `scale=${width}:-2:flags=lanczos`,
      '-c:v', 'libx264', '-threads', '2', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p',
      '-force_key_frames', `expr:${keys.map(n => `eq(n,${n})`).join('+')}`, '-movflags', '+faststart', movie);
    ffmpeg('-i', movie, '-vf', `select=eq(n\\,${top[0]})`, '-frames:v', '1', join(temp, 'top.png'));
    run('cwebp', '-quiet', '-q', '90', join(temp, 'top.png'), '-o', poster);
    ffmpeg('-i', movie, '-frames:v', '1', join(temp, 'start.png'));
    run('cwebp', '-quiet', '-q', '90', join(temp, 'start.png'), '-o', first);
    const bytes = statSync(movie).size + statSync(poster).size + statSync(first).size;
    if (bytes <= 400000) {
      console.log(`${id}: ${width}px, CRF ${crf}, ${bytes} bytes including Reduce Motion`);
      return bytes;
    }
  }
  throw new Error(`${id} needs a compression review before import`);
}

try {
  const ids = Object.keys(guides).sort();
  if (!ids.length) throw new Error('Empty guide manifest');
  const total = ids.reduce((sum, id) => sum + encode(id, guides[id]), 0);
  mkdirSync(output, { recursive: true });
  const rows = ids.map(id => {
    for (const ext of ['mp4', 'webp']) copyFileSync(join(temp, `${id}.${ext}`), join(output, `${id}.${ext}`));
    copyFileSync(join(temp, `${id}-start.webp`), join(output, `${id}-start.webp`));
    return `  ${id}: {\n    video: require('@assets/exercise-guides/${id}.mp4'),\n` +
      `    first: require('@assets/exercise-guides/${id}-start.webp'),\n` +
      `    poster: require('@assets/exercise-guides/${id}.webp'),\n    timing: ${JSON.stringify(guides[id])},\n  },`;
  });
  writeFileSync(registry, `import type { Guide } from './timing';\n\nexport const guides: Readonly<Record<string, Guide>> = {\n${rows.join('\n')}\n};\n`);
  console.log(`${ids.length} guides, ${total} bytes`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
