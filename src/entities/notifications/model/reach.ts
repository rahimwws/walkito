import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { kv } from '@/shared/lib/storage';

/**
 * Whether a reminder can reach her: permission granted, or never asked and so
 * still askable. False once it has been refused for good, which is when a
 * screen must not promise one and Home says that reminders are off.
 *
 * Read from the system, and kept in the store so the first frame of a screen
 * has an answer (it is wrong only for somebody who changed it in Settings
 * since the app was last open, and corrected as the check comes back).
 * Somebody who has never been asked reads as reachable: the Day 1 done screen
 * is where she is asked.
 */
const REACH_KEY = 'notifications/reach';

export type ReminderReach = { reachable: boolean; denied: boolean };

export async function readReminderReach(): Promise<ReminderReach> {
  try {
    const { granted, canAskAgain, status } = await Notifications.getPermissionsAsync();
    const denied = !granted && !canAskAgain && status !== 'undetermined';
    const reach = { reachable: granted || canAskAgain, denied };
    kv.set(REACH_KEY, JSON.stringify(reach));
    return reach;
  } catch {
    return { reachable: false, denied: false };
  }
}

function cachedReach(): ReminderReach {
  try {
    const raw = JSON.parse(kv.getString(REACH_KEY) ?? 'null') as Partial<ReminderReach> | null;
    if (raw != null && typeof raw.reachable === 'boolean') return { reachable: raw.reachable, denied: raw.denied === true };
  } catch {
    // Unreadable: treated as never asked.
  }
  return { reachable: true, denied: false };
}

/** The answer now, and again at every return to the app (Settings can change
 * it while the app is away). */
export function useReminderReach(): ReminderReach {
  const [reach, setReach] = useState(cachedReach);
  useEffect(() => {
    let alive = true;
    const check = () => {
      void readReminderReach().then((next) => {
        if (alive) setReach((was) => (was.reachable === next.reachable && was.denied === next.denied ? was : next));
      });
    };
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);
  return reach;
}

/** Whether a screen may promise a reminder. */
export function useRemindersReachable(): boolean {
  return useReminderReach().reachable;
}
