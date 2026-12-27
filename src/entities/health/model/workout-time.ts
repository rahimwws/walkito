import { WorkoutActivityType, queryWorkoutSamples } from '@kingstinct/react-native-healthkit';

import { healthAccess } from './health';
import { BASELINE_DAYS, medianOf } from './metrics';
import { dayKey } from './sleep';

const MIN_WEEKS_PER_DAY = 3;
const MAX_DEVIATION_MINUTES = 30;

function activitiesFor(moment: string): WorkoutActivityType[] {
  switch (moment) {
    case 'pre_run':
    case 'post_run':
      return [WorkoutActivityType.running];
    case 'pre_gym':
      return [WorkoutActivityType.traditionalStrengthTraining, WorkoutActivityType.functionalStrengthTraining];
    case 'pre_football':
      return [WorkoutActivityType.soccer];
    case 'pre_tennis':
      return [WorkoutActivityType.tennis];
    default:
      return [];
  }
}

export async function suggestedWorkoutTime(moment: string): Promise<{ days: number[]; minutes: number } | null> {
  const activities = activitiesFor(moment);
  if (!activities.length || (await healthAccess()) === 'never') return null;

  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - BASELINE_DAYS);
  const sport = activities.length === 1
    ? { workoutActivityType: activities[0] }
    : { OR: activities.map((workoutActivityType) => ({ workoutActivityType })) };
  const after = moment === 'post_run';
  const byDay = Array.from({ length: 7 }, () => new Map<string, number[]>());
  try {
    const workouts = await queryWorkoutSamples({
      limit: 0,
      filter: { ...sport, date: { startDate, endDate } },
    });
    for (const workout of workouts) {
      if (!activities.includes(workout.workoutActivityType)) continue;
      const start = new Date(workout.startDate);
      const end = new Date(workout.endDate);
      const at = after ? end : start;
      if (!(start < end && at >= startDate && end <= endDate)) continue;
      const dates = byDay[at.getDay()];
      const key = dayKey(at);
      const times = dates.get(key) ?? [];
      times.push(at.getHours() * 60 + at.getMinutes());
      dates.set(key, times);
    }
  } catch {
    return null;
  }

  const days = byDay.flatMap((dates, day) => dates.size >= MIN_WEEKS_PER_DAY ? [day] : []);
  const dates = days.flatMap((day) => [...byDay[day].values()]);
  const median = medianOf(dates.map((times) => after ? Math.max(...times) : Math.min(...times)));
  if (median == null) return null;
  const minutes = Math.round(median);
  if (dates.some((times) => times.some((time) => Math.abs(time - minutes) > MAX_DEVIATION_MINUTES))) return null;
  return { days, minutes };
}
