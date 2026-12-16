import type { AudioPlayer } from 'expo-audio';
import { requireOptionalNativeModule } from 'expo';

export type CuePlayer = AudioPlayer;

let available: boolean | undefined;
let ready: Promise<void> | undefined;

export function makeCue(source: number | { uri: string }, volume: number): CuePlayer | null {
  try {
    available ??= requireOptionalNativeModule('ExpoAudio') != null;
    if (!available) return null;
    const { createAudioPlayer, setAudioModeAsync } = require('expo-audio') as typeof import('expo-audio');
    ready ??= setAudioModeAsync({
      interruptionMode: 'mixWithOthers',
      playsInSilentMode: true,
      allowsRecording: false,
      shouldPlayInBackground: false,
    }).catch(() => undefined);
    const player = createAudioPlayer(source);
    player.volume = volume;
    return player;
  } catch {
    return null;
  }
}

export async function playCue(player: CuePlayer | null | undefined): Promise<void> {
  if (player == null) return;
  try {
    await ready;
    if (player.currentTime > 0) await player.seekTo(0);
    player.play();
  } catch {
    return;
  }
}
