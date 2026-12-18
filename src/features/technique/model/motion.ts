import { raise, grip } from './nets';

export type Id = 'heel_raise_plain' | 'foot_roll' | 'fascia_stretch';
export type Side = 'left' | 'right';
export type Point = { x: number; y: number };
type Rect = [number, number, number, number];
type Net = typeof grip;
type Stroke = { d: string; color: string; width: number };
export type Pose = {
  positions: Point[];
  uv: Point[];
  indices: number[];
  before: Stroke[];
  after: Stroke[];
  context: { src: Rect; dst: Rect } | null;
};
export const nativeSide: Record<Id, Side> = {
  heel_raise_plain: 'right', foot_roll: 'left', fascia_stretch: 'left'
};

export function mayDraw(id: Id, target: Side | null, verified = false) {
  'worklet';
  if (id !== 'heel_raise_plain' && id !== 'foot_roll' && id !== 'fascia_stretch') return null;
  if (target !== null && (verified !== true || (target !== 'left' && target !== 'right'))) return null;
  return { mirror: target != null && target !== nativeSide[id] };
}

export type Phase = 'up' | 'down' | 'hold' | 'outbound' | 'return' | 'enter';
type Sample = { amount: number; direction: -1|0|1 };

export function sample(id: Id, phase: Phase, t: number): Sample | null {
  'worklet';
  if (!Number.isFinite(t)) return null;
  const u = Math.max(0,Math.min(1,t));
  const p = u === .5 ? .5 : .5-.5*Math.cos(Math.PI*u);
  const forward = u === 1 ? 0 : 1;
  const backward = u === 1 ? 0 : -1;
  if (id === 'heel_raise_plain') {
    if (phase === 'up') return { amount: p, direction: forward };
    if (phase === 'hold') return { amount: 1, direction: 0 };
    if (phase === 'down') return { amount: 1-p, direction: backward };
  }
  if (id === 'foot_roll') {
    if (phase === 'outbound') return { amount: .5+.5*p, direction: forward };
    if (phase === 'return') return { amount: 1-p, direction: backward };
  }
  if (id === 'fascia_stretch') {
    if (phase === 'enter') return { amount: p, direction: forward };
    if (phase === 'hold') return { amount: 1, direction: 0 };
  }
  return null;
}

const roll = {
  xs: [78, 990, 1040],
  ys: [0, 310, 436, 520, 575, 630, 690, 765, 850, 975, 1130],
  to: [] as number[],
};

export function topology(id: Id) {
  'worklet';
  const net: Net = id === 'heel_raise_plain' ? raise : id === 'foot_roll' ? roll : grip;
  const uv: Point[] = [];
  const indices: number[] = [];
  const n = net.xs.length;
  for (let j = 0; j < net.ys.length; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * n + i;
      if (i + 1 < n && j + 1 < net.ys.length) indices.push(a, a+1, a+n, a+1, a+n+1, a+n);
      uv.push({ x: net.xs[i], y: net.ys[j] });
    }
  }
  return { id, uv, indices, to: net.to };
}

function line(list: Stroke[], d: string, color: string, width = 0) {
  'worklet';
  list.push({ d, color, width });
}
const purple = '#5D39C7';
const paper = '#FFFDFA';
function ring(x: number, y: number, r: number) {
  'worklet';
  return `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
}
function arrow(out: Stroke[], x: number, y: number, dx: number, dy: number, bend = 0, color?: string) {
  'worklet';
  const u = x + dx, v = y + dy;
  const len = Math.hypot(dx, dy);
  const cx = x + dx / 2 - bend * dy / len, cy = y + dy / 2 + bend * dx / len;
  const last = Math.hypot(u-cx, v-cy);
  const a = (u-cx) / last, b = (v-cy) / last;
  const d = `M${x} ${y}Q${cx} ${cy} ${u} ${v}M${u-35*a+33*b} ${v-35*b-33*a}L${u} ${v}L${u-35*a-33*b} ${v-35*b+33*a}`;
  line(out,d,paper,35);
  line(out,d,color ?? purple,20);
}
function pin(out: Stroke[], x: number, y: number) {
  'worklet';
  line(out,ring(x,y,19),paper);
  line(out,ring(x,y,12),purple);
}
export function pose(id: Id, net: ReturnType<typeof topology>, amount: number, direction: -1|0|1, stretchCueColor?: string): Pose {
  'worklet';
  const p = Number.isFinite(amount) ? Math.min(1,Math.max(0,amount)) : 0;
  const { uv, indices, to } = net;
  const before: Stroke[] = [], after: Stroke[] = [];
  let context: Pose['context'] = null;
  let positions: Point[];
  if (id === 'heel_raise_plain') {
    positions = uv.map(({x,y}, i) => ({
      x: 4 + .755 * (x + (to[2*i]-x)*p),
      y: 203 + .755 * (y-460 + (to[2*i+1]-y+460)*p),
    }));
    const f = Math.round(15*p);
    context = { src: [f%4*672+180, Math.floor(f/4)*504, 360, 504], dst: [731, 117, 349, 489] };
    line(before,'M1045 0H1080V118H1045Z','#EDE6DA');
    line(before,'M62 679H740','#DCCFBB',7);
    line(before,`M${139+345*p} 681H697`,'#E4D7C6',19);
    line(after,'M494 680H624',paper,26);
    line(after,'M494 680H624',purple,13);
    pin(after,539,680);
    if (direction) {
      const x = 72 + 73*p, y = 571 - 197*p;
      arrow(after,x,y - (direction < 0 ? 79 : 0),0,-direction*149);
    }
  } else if (id === 'foot_roll') {
    const origin = 340-320*p;
    const x = 632-160*p, y = 637, r = 83;
    const angle = -160*p/r;
    positions = uv.map(({x,y}) => {
      const shin = Math.max(0,(752-y)/461);
      return {x: origin + .68*x + shin*(130*p-38), y: 146 + .68*(y-460)};
    });
    line(before,'M51 720H1029','#DCCFBB',7);
    line(before,`M${x-121} 722H${x+121}`,'#E4D7C6',18);
    line(before,ring(x,y,r),'#7652CF');
    line(before,ring(x,y,r-4),'#7955D5',8);
    for (let i = 0; i < 3; i++) {
      const t = angle + i*2*Math.PI/3;
      const xx = x+53*Math.cos(t), yy = y+53*Math.sin(t);
      line(before,ring(xx,yy, i===0 ? 12 : 7),i===0 ? '#FFFFFF' : '#C7B4FA');
    }
    const c = Math.cos(angle), s = Math.sin(angle);
    line(before,`M${x-72*s} ${y+72*c}Q${x+65*c} ${y+65*s} ${x+72*s} ${y-72*c}`,'#BFA8F8',9);
    line(after,`M${x-21} 554H${x+21}`,'#432585',7);
    if (direction) arrow(after,origin+247+direction*99,316,-direction*198,0);
  } else {
    positions = uv.map(({x,y},i) => ({
      x: x+(to[2*i]-x)*(1-p),
      y: y+(to[2*i+1]-y)*(1-p),
    }));
    if (direction === 1 && p < 1) arrow(after,1023-23*p,285-75*p,-150,-140,50,stretchCueColor);
    if (p === 1) {
      line(after,'M323 386Q464 305 625 374','#FFFFFF',24);
      line(after,'M323 386Q464 305 625 374',stretchCueColor ?? purple,12);
    }
  }
  return { positions, uv, indices, before, after, context };
}
