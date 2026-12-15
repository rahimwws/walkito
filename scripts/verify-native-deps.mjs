#!/usr/bin/env node
import { statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const app = createRequire(join(root, 'package.json'));
const problems = [];
const common = ['libskia', 'libsvg', 'libskshaper', 'libskparagraph', 'libskunicode_core', 'libskottie', 'libsksg'];
const apple = [...common, 'libskunicode_libgrapheme'];
const android = [...common, 'libskunicode_icu', 'libjsonreader'];

function check(file) {
  const stat = statSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile() || stat.size === 0) problems.push(`Missing or empty: ${relative(root, file)}`);
}

function checkSkia() {
  const skia = createRequire(app.resolve('@shopify/react-native-skia/package.json'));
  const { dependencies } = skia('./package.json');
  const platforms = {
    'react-native-skia-apple-ios': ['ios-arm64_arm64e', 'ios-arm64_arm64e_x86_64-simulator'],
    'react-native-skia-apple-macos': ['macos-arm64_x86_64'],
    'react-native-skia-android': ['arm64-v8a', 'armeabi-v7a', 'x86', 'x86_64'],
  };
  for (const [name, slices] of Object.entries(platforms)) {
    const manifest = skia.resolve(`${name}/package.json`);
    const { version } = skia(manifest);
    if (version !== dependencies[name]) {
      problems.push(`${name}: installed ${version}, Skia requires ${dependencies[name]}`);
    }
    const libs = join(dirname(manifest), 'libs');
    const isAndroid = name === 'react-native-skia-android';
    const archives = isAndroid ? android : apple;
    for (const library of archives) {
      const dir = isAndroid ? libs : join(libs, `${library}.xcframework`);
      if (!isAndroid) check(join(dir, 'Info.plist'));
      for (const slice of slices) check(join(dir, slice, `${library}.a`));
    }
    console.log(`${name}@${version}: checked ${archives.length * slices.length} archives`);
  }
}

try {
  checkSkia();
} catch (error) {
  problems.push(error.message);
}

const { expo } = app('./app.json');
const adaptive = expo.android.adaptiveIcon;
for (const path of [expo.icon, adaptive.foregroundImage, adaptive.backgroundImage, adaptive.monochromeImage]) {
  check(resolve(root, path));
}

if (problems.length > 0) {
  console.error(`Native dependency problems:\n${problems.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('Skia archives and native app icons are present.');
}
