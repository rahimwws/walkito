import source from './exercise-motion.json';

type SideRole = 'support' | 'leg' | 'foot';
type Entry = { thumbnail: number[]; sideRole: string; steps: { sha256: string }[] };

const entries: Record<string, Entry> = source.exercises;

export function thumbnailFocus(exerciseId: string, sha256?: string) {
  if (!Object.hasOwn(entries, exerciseId)) return null;
  if (sha256 && entries[exerciseId].steps[0].sha256 !== sha256) return null;
  const [x, y, zoom] = entries[exerciseId].thumbnail;
  return { x, y, zoom };
}

export function sideRole(exerciseId: string): SideRole {
  if (exerciseId === 'star_reach') return 'support';
  if (exerciseId === 'split_squat' || exerciseId === 'heel_raise_step') return 'leg';
  const role = entries[exerciseId]?.sideRole;
  return role === 'support' || role === 'leg' ? role : 'foot';
}

export { source as exerciseMotion };
