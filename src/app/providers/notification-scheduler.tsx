import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import {
  Notifications,
  PLAN_KIND,
  markDelivered,
  onAppOpen,
  refresh,
  reportNotificationPermission,
  setAudience,
  setSessionWindow,
  setTrialContext,
  trialWeekWhen,
} from '@/entities/notifications';
import { useIntake } from '@/entities/profile';
import { sessions, todayKey, useLogsVersion, usePlanVersion } from '@/entities/program';
import { programmeStart, stopHeld, usePerson } from '@/entities/programme';
import { useStrengthVersion } from '@/shared/lib/strength';
import { accessAt, freeFinishedAt, freeSession, purchases, useFreeSession } from '@/entities/purchase';
import { useOnboarded } from '@/entities/session';
import { useCareStreakVisible } from '@/features/care-week';
import { useGentleDay } from '@/features/gentle-day';
import { currentProgramme, programmeReminders, programmeSession, sessionWindow, trialSession } from '@/features/next-session';
import { useZones } from '@/features/next-session/zones';
import { getLanguage, subscribeToLanguage } from '@/shared/lib/i18n';

// The first week's own pushes (`trial-week.ts`) are for everybody with a plan.
trialWeekWhen(() => purchases.entitled());
setSessionWindow((now, days) => {
  const programme = currentProgramme();
  if (!programme) return sessionWindow(now, days);
  const records = sessions();
  const items = programmeReminders(programme, {
    now, days, language: getLanguage(), started: programmeStart(), free: freeSession(), finishedAt: freeFinishedAt(),
    entitled: at => purchases.entitled() && (at === now || accessAt(at)),
    done: (id, at) => records.some(r => r.routineId === id && r.date === todayKey(at)
      && r.exercises.length > 0 && r.exercises.every(e => e.status !== 'skipped')),
    minutes: (s, at) => Math.max(1, Math.round(programmeSession(programme, s.id, at).seconds / 60)),
  });
  return { items, quietToday: false, programme: true };
});

setTrialContext((at, language) => {
  const programme = currentProgramme();
  return programme && {
    enabled: programme.person.reminders && !stopHeld(programme.person),
    session: trialSession(programme, at, programmeStart(), language),
  };
});

/**
 * Keeps the notification window current, and records that the user was here.
 *
 * Two jobs, and the second is the one with teeth. The backoff that silences the
 * app after three unopened messages is cleared by *any* open, not only by a tap
 * on a notification — someone who opens the app every morning of their own
 * accord otherwise looks identical, to that counter, to someone ignoring it.
 *
 * Runs on mount and on every return to the foreground. Rebuilding the window is
 * idempotent and cheap, and doing it on the way in is what keeps a plan that
 * changed overnight from firing yesterday's message.
 */
export function useNotificationScheduler(): void {
  /**
   * The onboarding fact the copy speaks to — their sport.
   *
   * Introduced here because notifications may not import the profile. Set
   * during render rather than in an effect, so it is in place before the effect
   * below plans the first window; and re-planned when it changes, which is the
   * moment onboarding finishes.
   */
  const intake = useIntake();
  const onboarded = useOnboarded();
  const person = usePerson();
  const free = useFreeSession();
  useEffect(() => {
    if (person && AppState.currentState !== 'background') void refresh();
  }, [person, free]);
  const showStreak = useCareStreakVisible();
  const restOn = useGentleDay() ? todayKey() : null;
  setAudience({ sport: intake?.sport ?? null, showStreak, restOn });
  useEffect(() => {
    if (onboarded && intake != null && AppState.currentState !== 'background') void onAppOpen();
  }, [onboarded, intake]);

  // A session finished (or a log written) while the app is open: the window is
  // laid again, since the first week's pushes are timed from the last session
  // (23.5 hours on) and the reasons they name depend on what was done.
  const logs = useLogsVersion();
  const plan = usePlanVersion();
  const zones = useZones().join(',');
  const strength = useStrengthVersion();
  const previous = useRef({ logs, plan, showStreak, restOn, zones, strength });
  useEffect(() => {
    const before = previous.current;
    if (before.logs === logs && before.plan === plan && before.showStreak === showStreak && before.restOn === restOn && before.zones === zones && before.strength === strength) return;
    previous.current = { logs, plan, showStreak, restOn, zones, strength };
    if (AppState.currentState === 'active') void refresh();
  }, [logs, plan, showStreak, restOn, zones, strength]);

  useEffect(() => purchases.subscribe(() => { void refresh(); }), []);

  useEffect(() => {
    // Only when someone is actually looking. HealthKit now relaunches the app
    // in the background on its hourly wakes, and this root mounts for those
    // too — counted as opens, they would clear the unopened streak every hour
    // and mark every day "opened", which silences the evening check-in and
    // disarms the backoff entirely. `!== 'background'` rather than `=== 'active'`
    // because a cold launch can still read `unknown` or `inactive` here.
    if (AppState.currentState !== 'background') {
      void onAppOpen();
      void reportNotificationPermission();
    }

    const app = AppState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      void onAppOpen();
      void reportNotificationPermission();
    });

    /**
     * Re-plan when the language changes.
     *
     * Notification copy is resolved at *schedule* time — `planWindow` bakes
     * finished text into each item and hands it to iOS, which holds it until
     * the fire date. There is no delivery-time hook to translate in, so a
     * week's queue keeps the language it was laid down in.
     *
     * The foreground listener above already rebuilds the window and would
     * eventually catch it, but "eventually" is the problem: anything due
     * between the switch and the next foreground arrives in the old language.
     * Subscribing to the store covers every place the language can change —
     * the onboarding header badge as well as the settings sheet — instead of
     * asking each of those to remember to call this.
     */
    const language = subscribeToLanguage(() => {
      void onAppOpen();
    });

    /**
     * What the system actually presented.
     *
     * The scheduler plans; only this says a message was really delivered. A
     * phone that was off, or a notification the user had already silenced in
     * Settings, never arrived — counting those against the unopened streak
     * would quietly pause an app nobody ignored.
     */
    const delivered = Notifications.addNotificationReceivedListener((notification) => {
      const data = notification.request.content.data as
        | { kind?: string; notification?: string; date?: string }
        | undefined;
      if (data?.kind !== PLAN_KIND) return;
      if (data.notification == null || data.date == null) return;
      markDelivered(data.notification as never, data.date);
    });

    return () => {
      app.remove();
      delivered.remove();
      // Returns its own unsubscribe rather than an emitter subscription.
      language();
    };
  }, []);
}
