import type { Id, Phase } from './motion';

export type Segment = { cue: number; phase?: Phase; seconds: number };
type Tempo = { up: number; hold: number; down: number };

export function isPilot(id: string): id is Id {
  return id === 'foot_roll' || id === 'fascia_stretch' || id === 'heel_raise_plain';
}

export function exampleFor(id: Id, tempo: Tempo): Segment[] {
  if (id === 'heel_raise_plain') return [
    { cue: 0, seconds: 1.5 },
    { cue: 1, phase: 'up', seconds: tempo.up },
    { cue: 2, phase: 'hold', seconds: tempo.hold },
    { cue: 2, phase: 'down', seconds: tempo.down },
  ];
  if (id === 'foot_roll') return [
    { cue: 0, seconds: 1.6 },
    { cue: 1, phase: 'outbound', seconds: 2 },
    { cue: 2, phase: 'return', seconds: 3 },
  ];
  return [
    { cue: 0, seconds: 1.3 },
    { cue: 1, seconds: 1.3 },
    { cue: 2, phase: 'enter', seconds: 1.9 },
  ];
}

export function sampleAt(sequence: readonly Segment[], seconds: number) {
  'worklet';
  let offset = 0;
  for (let index = 0; index < sequence.length; index++) {
    const item = sequence[index];
    if (seconds < offset + item.seconds || index === sequence.length - 1) {
      const t = Math.max(0, Math.min(1, (seconds - offset) / item.seconds));
      return { index, cue: item.cue, phase: item.phase, t: item.phase === 'hold' ? 1 : t };
    }
    offset += item.seconds;
  }
  return null;
}
