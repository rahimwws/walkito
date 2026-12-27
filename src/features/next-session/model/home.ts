import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { alreadyFinished, scheduledSession } from './sessions';
import { useTimetable } from './store';
import { inHomeWindow } from './timetable';
import { todayKey } from '@/entities/program';

export function useHomeMoment(home: boolean) {
  const schedule = useTimetable();
  const focused = useIsFocused();
  const [, tick] = useState(0);
  const minutes = schedule?.minutes;
  useEffect(() => {
    if (!home || !focused || minutes == null) return;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      if (AppState.currentState === 'background') return;
      tick(n => n + 1);
      const now = Date.now();
      const start = new Date(now).setHours(0, minutes, 0, 0);
      const boundary = [start - 7_200_000, start + 3_600_001, new Date(now).setHours(24, 0, 0, 0)]
        .filter(at => at > now);
      timer = setTimeout(update, Math.min(...boundary) - now);
    };
    update();
    const sub = AppState.addEventListener('change', update);
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [home, focused, minutes]);
  const now = Date.now();
  if (!home || !schedule || !inHomeWindow(schedule, now)) return null;
  const selected = scheduledSession(schedule.moment, now);
  return selected && !alreadyFinished(schedule.moment, selected.id, todayKey(now)) ? schedule.moment : null;
}
