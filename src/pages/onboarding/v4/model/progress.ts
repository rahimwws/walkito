import { kv } from '@/shared/lib/storage';
import { choices } from './choices';
import { answers, next, options, type Place } from './flow';

export const progressKey = 'onboarding/v4/progress';

export function resume(): Place | null {
  const raw = kv.getString(progressKey);
  if (!raw) return null;
  try {
    const p: Place = JSON.parse(raw);
    if (!Array.isArray(p.trail) || !Number.isInteger(p.index) || p.index < 1 || p.index >= p.trail.length)
      return null;
    if (p.trail[0].id !== 'entry' || p.trail[0].value !== 'none') return null;
    for (let index = 0; index < p.trail.length; index++) {
      const { id, value } = p.trail[index];
      if (!Object.hasOwn(choices, id)) return null;
      const a = answers({ ...p, index });
      const allowed = options(id, a);
      if (value != null && ![value].flat().every((x) => allowed.includes(x))) return null;
      if (index + 1 < p.trail.length && (!value?.length || next(id, a) !== p.trail[index + 1].id)) return null;
    }
    return p;
  } catch {
    return null;
  }
}
