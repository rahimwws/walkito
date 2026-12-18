import {
  BlendMode, FilterMode, MipmapMode, PaintStyle, Skia, StrokeCap, StrokeJoin,
  TileMode, VertexMode, type SkCanvas, type SkImage,
} from '@shopify/react-native-skia';
import { mayDraw, pose, sample, type Phase, type Id, type Pose, type Side, type topology } from './motion';

function marks(canvas: SkCanvas, paths: Pose['before']) {
  'worklet';
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setStrokeCap(StrokeCap.Round);
  paint.setStrokeJoin(StrokeJoin.Round);
  for (const mark of paths) {
    const path = Skia.Path.MakeFromSVGString(mark.d);
    if (!path) continue;
    paint.setColor(Skia.Color(mark.color));
    paint.setStyle(mark.width ? PaintStyle.Stroke : PaintStyle.Fill);
    paint.setStrokeWidth(mark.width);
    canvas.drawPath(path, paint);
    path.dispose();
  }
  paint.dispose();
}

type Request = {
  id: Id;
  target: Side | null;
  sideVerified: boolean;
  registered: boolean;
  phase: Phase;
  phaseProgress: number;
  stretchCueColor?: string;
  master: SkImage;
  stance: SkImage | null;
  net: ReturnType<typeof topology>;
};

export function draw(canvas: SkCanvas, r: Request) {
  'worklet';
  const side = mayDraw(r.id, r.target, r.sideVerified);
  const state = sample(r.id, r.phase, r.phaseProgress);
  if (!side || !state || !r.registered || r.net.id !== r.id) return false;
  if (r.master.width() !== 1080 || r.master.height() !== (r.id === 'fascia_stretch' ? 810 : 1140)) return false;
  if (r.id === 'heel_raise_plain' && (r.stance?.width() !== 2688 || r.stance.height() !== 2016)) return false;
  const scene = pose(r.id, r.net, state.amount, state.direction, r.stretchCueColor);
  canvas.save();
  if (side.mirror) {
    canvas.translate(1080, 0);
    canvas.scale(-1, 1);
  }
  if (scene.context && r.stance) {
    canvas.drawImageRectOptions(r.stance, Skia.XYWHRect(...scene.context.src), Skia.XYWHRect(...scene.context.dst), FilterMode.Linear, MipmapMode.None);
  }
  marks(canvas, scene.before);
  const mesh = Skia.MakeVertices(VertexMode.Triangles, scene.positions, scene.uv, undefined, scene.indices);
  const shader = r.master.makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None);
  const paint = Skia.Paint();
  paint.setColor(Skia.Color('#FFFFFF'));
  paint.setShader(shader);
  canvas.drawVertices(mesh, BlendMode.Modulate, paint);
  paint.dispose();
  shader.dispose();
  mesh.dispose();
  marks(canvas, scene.after);
  canvas.restore();
  return true;
}
