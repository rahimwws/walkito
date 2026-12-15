import { makeCue, playCue, type CuePlayer } from '@/shared/lib/cue-audio';

import { releaseCue } from './release-cue';

type Cue = 'tick' | 'go';
const VOLUME = 0.8;
let players: Record<Cue, CuePlayer | null> | null = null;

export function preloadCountInSounds(): void {
  if (players != null) return;
  players = {
    tick: makeCue(require('@assets/sounds/count-tick.wav'), VOLUME),
    go: makeCue(require('@assets/sounds/count-go.wav'), VOLUME),
  };
}

export function playCountInCue(which: Cue): void {
  preloadCountInSounds();
  void playCue(players?.[which]);
}

export function stopCountInSounds(): void {
  releaseCue(players?.tick);
  releaseCue(players?.go);
  players = null;
}
