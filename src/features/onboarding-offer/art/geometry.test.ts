import { expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

import { contactHeight, demoLayout, excursion, fitArt } from './geometry';
import { contactHeights, meshes, registrations } from './registrations';

test('every crop, pivot and landmark is in its own master coordinates', () => {
  const layers = new Set<string>();
  for (const { canvas: [w, h], parts, landmarks } of Object.values(registrations)) {
    for (const { rect: [x, y, width, height], pivot, sha256 } of parts) {
      expect(x >= 0 && y >= 0 && x + width <= w && y + height <= h).toBe(true);
      expect(pivot[0] >= 0 && pivot[0] <= w && pivot[1] >= 0 && pivot[1] <= h).toBe(true);
      layers.add(sha256);
    }
    for (const [x, y] of Object.values(landmarks)) {
      expect(x >= 0 && x <= w && y >= 0 && y <= h).toBe(true);
    }
  }
  const folder = new URL('../../../../assets/soft-steps/', import.meta.url);
  const files = readdirSync(folder).sort();
  expect(files).toEqual(['gift-box.webp', 'gift-ribbon.webp']);
  expect(layers).toEqual(new Set(files.map(file =>
    createHash('sha256').update(readFileSync(new URL(file, folder))).digest('hex')
  )));
});

test('24 by 24 cells share the exact landmark vertices', () => {
  for (const [key, mesh] of Object.entries(meshes)) {
    const name = key === 'roll' || key === 'arch' ? 'rig' : key as keyof typeof registrations;
    expect(mesh.xs.length).toBe(25);
    expect(mesh.ys.length).toBe(25);
    expect(mesh.weights.length).toBe(25 * 25);
    expect(mesh.weights.every(n => n >= 0 && n <= 65535)).toBe(true);
    for (const [x, y] of Object.values(registrations[name].landmarks)) {
      expect(mesh.xs).toContain(x);
      expect(mesh.ys).toContain(y);
    }
  }
});

test('arch lift never translates the foot or moves the heel or metatarsals', () => {
  const { xs, weights, span } = meshes.arch;
  const [w, h] = registrations.rig.canvas;
  expect(span[0]).toBe(0);
  expect(span[1]).toBeCloseTo(-0.023 * h);
  expect(weights.every((value, i) => {
    const u = xs[i % xs.length] / w;
    return (u > 0.26 && u < 0.69) || value === 0;
  })).toBe(true);
  expect(excursion('arch', 0)).toBe(0);
  expect(excursion('arch', 1)).toBeCloseTo(0.5);
  expect(excursion('arch', 2)).toBe(1);
});

test('contact samples and phase direction agree with heel-left rolling', () => {
  const { left, ballX, travel, radius, scale } = demoLayout('roll', 362, 219);
  const footWidth = scale * registrations.rig.canvas[0];
  for (let phase = 0; phase <= 2; phase++) {
    const q = excursion('roll', phase);
    const contact = ballX + (travel * q) / 2 - (left + travel * q);
    expect(contact / footWidth).toBeCloseTo([0.419, 0.304, 0.534][phase], 6);
    expect(radius / footWidth).toBeCloseTo(0.111, 6);
    expect(contactHeight(q)).toBe(contactHeights[[32, 64, 0][phase]]);
  }
  expect(excursion('roll', 1.5)).toBeCloseTo(0);
});

test('map registration mirrors around the whole viewport and the grip remains in view', () => {
  const unmirrored = fitArt('map', 266, 409.32, false, false);
  const mirrored = fitArt('map', 266, 409.32, false, true);
  expect(unmirrored.scale).toBe(mirrored.scale);
  expect(mirrored.transform[0].translateX).toBeCloseTo(266 - unmirrored.x);
  expect(mirrored.transform[2].scaleX).toBe(-unmirrored.scale);
  const { canvas: [w], landmarks: { grip, heel } } = registrations.stretch;
  for (const height of [275, 295]) {
    const { scale, y } = fitArt('stretch', 370, height, false, false);
    expect((w + meshes.stretch.span[0]) * scale).toBeCloseTo(370);
    expect(y + (grip[1] + meshes.stretch.span[1]) * scale).toBeLessThan(height);
    expect(y + heel[1] * scale).toBeGreaterThan(0);
  }
});
