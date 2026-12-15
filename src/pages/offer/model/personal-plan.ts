import type { PlanSettings } from '@/entities/program';
import type { Key } from '@/shared/lib/i18n';

const GOALS = {
  mornings: 'story.goals.mornings',
  walk: 'story.goals.walk',
  shift: 'story.goals.shift',
  runs: 'story.goals.runs',
  shoes: 'story.goals.shoes',
  evenings: 'story.goals.evenings',
} as const satisfies Record<string, Key>;

export const PLAN_REVIEW = { author: 'Kolodi', quote: 'story.reviews.kolodi' } as const;

type PersonalPlanInput = {
  name: string;
  freeDays: number | null;
  goals: readonly string[];
  settings: Pick<PlanSettings, 'daysPerWeek' | 'defaultMinutes'> | null;
  done: boolean;
  resting: boolean;
  safety?: readonly string[];
};

export function personalPlanOf({ name, freeDays, goals, settings, done, resting, safety }: PersonalPlanInput) {
  const first = name.trim().split(/\s+/)[0];
  const chosen = (Object.keys(GOALS) as (keyof typeof GOALS)[]).filter((goal) => goals.includes(goal));
  const rest = resting || (Array.isArray(safety) && safety.some((answer) => answer !== 'none'));
  const target =
    settings != null && [3, 5, 7].includes(settings.daysPerWeek) && [3, 5, 10].includes(settings.defaultMinutes)
      ? { days: settings.daysPerWeek, minutes: settings.defaultMinutes }
      : null;
  return {
    name: first.length > 0 && first.length <= 24 && !first.includes('@') ? first : null,
    goal: chosen.length === 1 ? GOALS[chosen[0]] : null,
    target,
    free: rest ? 'personalOffer.freeRest' : done ? 'personalOffer.freeMornings' : 'personalOffer.freeStart',
    next: freeDays === 7 ? 'personalOffer.week' : 'personalOffer.prices',
  } as const;
}
