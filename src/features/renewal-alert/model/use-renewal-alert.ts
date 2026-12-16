import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';

import {
  Notifications,
  layTrialReminder,
  onNotificationsGranted,
  refresh,
  reminderEnabled,
  requestNotificationAccess,
  scheduleTrialReminder,
  setReminderEnabled,
  trialEndingDay,
  useReminderEnabled,
} from '@/entities/notifications';
import { isTrialWindowKnown, subscribeTrialWindow, trialWindow } from '@/entities/purchase';

export function renewalAlertEnabled(): boolean {
  return reminderEnabled('renewal');
}

async function syncTrial(): Promise<void> {
  if (!isTrialWindowKnown()) {
    if (!renewalAlertEnabled()) await layTrialReminder();
    return;
  }
  const before = trialEndingDay();
  await scheduleTrialReminder(trialWindow());
  if (before !== trialEndingDay()) await refresh();
}

export function useRenewalAlertSync(): void {
  useEffect(() => {
    const sync = () => void syncTrial().catch(() => undefined);
    const unsubscribe = subscribeTrialWindow(sync);
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    sync();
    return () => {
      app.remove();
      unsubscribe();
    };
  }, []);
}

type Permission = { allowed: boolean; canAsk: boolean };

async function readPermission(): Promise<Permission> {
  try {
    const { granted, status, canAskAgain } = await Notifications.getPermissionsAsync();
    return { allowed: granted, canAsk: !granted && canAskAgain && status === 'undetermined' };
  } catch {
    return { allowed: false, canAsk: false };
  }
}

function toggle(next: boolean): void {
  void setReminderEnabled('renewal', next).catch(() => undefined);
}

export function useRenewalAlert() {
  const enabled = useReminderEnabled('renewal');
  const [permission, setPermission] = useState<Permission | null>(null);
  const [asking, setAsking] = useState(false);
  const inFlight = useRef(false);
  const version = useRef(0);

  const check = useCallback(async () => {
    const request = ++version.current;
    const next = await readPermission();
    if (request === version.current) setPermission(next);
  }, []);

  useEffect(() => {
    const update = () => void check();
    const granted = onNotificationsGranted(update);
    const app = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setPermission(null);
      update();
    });
    update();
    return () => {
      version.current++;
      app.remove();
      granted();
    };
  }, [check]);

  const allow = async () => {
    if (inFlight.current || permission == null || permission.allowed || !renewalAlertEnabled()) return;
    inFlight.current = true;
    setAsking(true);
    try {
      if (permission.canAsk) await requestNotificationAccess('trial_reminder');
      else await Linking.openSettings().catch(() => undefined);
    } finally {
      await check();
      inFlight.current = false;
      setAsking(false);
    }
  };

  return {
    enabled,
    allowed: permission?.allowed ?? false,
    canAsk: permission?.canAsk ?? false,
    busy: asking || permission == null,
    toggle,
    allow: () => void allow(),
  };
}

export type RenewalAlert = ReturnType<typeof useRenewalAlert>;
