import { useEffect, useReducer } from 'react';
import { AppState } from 'react-native';

import { getIntake, useIntake } from '@/entities/profile';
import { gentleDayToday as inProgram, todayKey, useLogsVersion, useProgramState } from '@/entities/program';

import { restDay, useRestOn } from './rest';

export function gentleDayToday(now = Date.now()) {
  return restDay() === todayKey(now) || inProgram(now, getIntake());
}

export function useGentleDay(): boolean {
  const intake = useIntake();
  useLogsVersion();
  useProgramState();
  const [, refresh] = useReducer((tick: number) => tick + 1, 0);
  const date = todayKey();
  const resting = useRestOn(date);

  useEffect(() => {
    const timer = setTimeout(refresh, new Date().setHours(24, 0, 0, 250) - Date.now());
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [date]);

  return resting || inProgram(Date.now(), intake);
}
