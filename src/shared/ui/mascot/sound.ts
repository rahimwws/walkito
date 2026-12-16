import { makeCue, playCue, type CuePlayer } from '@/shared/lib/cue-audio';

export type MascotSound = 'happy' | 'sad' | 'hmm' | 'boing' | 'cheer' | 'gift' | 'step' | 'pop';

/** Full: the files are already mastered to -1 dBFS, short and soft-edged,
 * and anything less was lost under a phone speaker. */
const VOLUME = 1;

const SOURCES: Record<MascotSound, number> = {
  happy: require('@assets/sounds/mascot-happy.wav'),
  sad: require('@assets/sounds/mascot-sad.wav'),
  hmm: require('@assets/sounds/mascot-hmm.wav'),
  boing: require('@assets/sounds/mascot-boing.wav'),
  cheer: require('@assets/sounds/mascot-cheer.wav'),
  gift: require('@assets/sounds/mascot-gift.wav'),
  step: require('@assets/sounds/mascot-step.wav'),
  pop: require('@assets/sounds/mascot-pop.wav'),
};

/** One player per sound, made the first time it is wanted and kept for the
 * life of the app, like the count-in's. A player is a whole media pipeline
 * on Android, so a screen asks only for the sounds it plays. */
const players: Partial<Record<MascotSound, CuePlayer | null>> = {};

function playerFor(which: MascotSound): CuePlayer | null {
  if (!(which in players)) players[which] = makeCue(SOURCES[which], VOLUME);
  return players[which] ?? null;
}

/** Make these players now, so the first sound is not the one that waits for its file. */
export function preloadMascotSounds(which: readonly MascotSound[]): void {
  for (const sound of which) playerFor(sound);
}

/** Play one from the top. Never throws. */
export function playMascotSound(which: MascotSound): void {
  void playCue(playerFor(which));
}
