import type { CuePlayer } from '@/shared/lib/cue-audio';

export function releaseCue(player: Pick<CuePlayer, 'pause' | 'release'> | null | undefined): void {
  if (player == null) return;
  try {
    player.pause();
  } catch {}
  try {
    player.release();
  } catch {}
}
