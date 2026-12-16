import { PHOTOGRAPHED_IDS } from './photographed';

/**
 * Every exercise that has step photos, by catalogue id.
 *
 * In `shared/config` rather than beside the player because the plan engine
 * reads it too: an exercise without photos is never scheduled, and the
 * library, the routines and the plan do not show it. What is photographed is
 * decided by `scripts/exercise-photos.mjs`, never by hand. Kept apart from the
 * photographs themselves so reading it loads no image.
 */
export const PHOTOGRAPHED: ReadonlySet<string> = new Set(PHOTOGRAPHED_IDS);

/** Whether an exercise can be shown at all. */
export function hasPhotos(exerciseId: string): boolean {
  return PHOTOGRAPHED.has(exerciseId);
}
