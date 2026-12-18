import { BlendMode, Skia, VertexMode, type SkPoint } from '@shopify/react-native-skia';

import { meshes } from './registrations';

export type Field = keyof typeof meshes;

const SIZE = 256;

const displacement = `
uniform shader illustration;
uniform shader mesh;
uniform float2 uv;
uniform float2 amount;

float2 shift(float2 p) {
  return mesh.eval(p * uv).rg * amount;
}

half4 main(float2 p) {
  float2 q = p - shift(p);
  q = p - shift(q);
  return illustration.eval(p - shift(q));
}
`;

export function makeField(name: Field) {
  const { xs, ys, weights, span } = meshes[name];
  const uv = [SIZE / xs[xs.length - 1], SIZE / ys[ys.length - 1]];
  const surface = Skia.Surface.Make(SIZE, SIZE);
  const source = Skia.RuntimeEffect.Make(displacement);
  if (!source || !surface) return null;
  const positions: SkPoint[] = [];
  const colors: Float32Array[] = [];
  const indices: number[] = [];
  const cols = xs.length;
  for (let j = 0; j < ys.length; ++j) {
    for (let i = 0; i < cols; ++i) {
      const index = i + j * cols;
      const rg = weights[index];
      positions.push({ x: xs[i] * uv[0], y: ys[j] * uv[1] });
      colors.push(new Float32Array([(rg >> 8) / 255, (rg & 255) / 255, 0, 1]));
      if (i && j) {
        indices.push(index - cols - 1, index - cols, index, index, index - 1, index - cols - 1);
      }
    }
  }
  const grid = Skia.MakeVertices(VertexMode.Triangles, positions, null, colors, indices);
  surface.getCanvas().drawVertices(grid, BlendMode.Dst, Skia.Paint());
  const image = surface.makeImageSnapshot();
  grid.dispose();
  surface.dispose();
  return { source, image, uv, span };
}
