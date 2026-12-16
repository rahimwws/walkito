import { makeCue, playCue, type CuePlayer } from '@/shared/lib/cue-audio';

import type { Language } from '@/shared/lib/i18n';

import { releaseCue } from './release-cue';
import { voiceSource } from './voice-cache';

/**
 * The spoken instruction for each exercise, played once as the move starts.
 *
 * The recordings are not bundled: they are listed in `shared/config`'s voice
 * manifest and fetched ahead of time by `voice-cache`, so a new recording
 * ships over the air. Only audio recordings are used.
 */
const VOLUME = 1;

let current: CuePlayer | null = null;
let speakingUntil = 0;

/** Whether an instruction is being spoken now — the tempo stays quiet under it. */
export function instructionSpeaking(now: number = Date.now()): boolean {
  return now < speakingUntil;
}

/** Whether this exercise has an instruction in this language. */
export function hasInstruction(exerciseId: string, language: Language): boolean {
  return voiceSource(language, exerciseId) != null;
}

/** Stop whatever instruction is playing. */
export function stopInstruction(): void {
  speakingUntil = 0;
  releaseCue(current);
  current = null;
}

/** Speak the instruction for an exercise, replacing any still playing. */
export function playInstruction(exerciseId: string, language: Language): void {
  stopInstruction();
  const clip = voiceSource(language, exerciseId);
  if (clip == null) return;
  current = makeCue({ uri: clip.uri }, VOLUME);
  if (current == null) return;
  void playCue(current);
  speakingUntil = Date.now() + clip.ms;
}
