/**
 * Putting the ladder's decisions on the system's calendar.
 *
 * iOS holds at most **64** pending local notifications and silently drops the
 * rest, so the full eighty-four-day program is never scheduled. A week is
 * planned at a time and refreshed whenever the app comes forward.
 *
 * The whole window is cancelled and rebuilt rather than patched. Patching is
 * where duplicates come from: a day whose signals changed needs its old entry
 * gone, and "cancel the ones that moved" is a diff nobody gets right twice.
 * Cancelling everything we own costs one call and cannot drift.
 */

import * as Notifications from 'expo-notifications';

import { STEP_CHECK_MARK, healthSignals } from '@/entities/health';
import { currentDay, nextSession, painEntriesOn, toDateKey } from '@/entities/program';
import { SUPPORT_EMAIL } from '@/shared/config';
import { getLanguage } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';

import { announceReminders } from './announce';
import { currentAudience } from './audience';
import { readDelivery, writeDelivery } from './delivery-store';
import { messageFor, onFeetMessage, retestFollowUpBody, stepsCheckMessage, trialMessage } from './copy';
import {
  ESSENTIAL_THROUGH,
  FOLLOW_UP_HOURS,
  PRIORITY,
  RETEST_FOLLOW_UP,
  WINBACK_DAYS,
  decide,
  type NotificationKind,
} from './ladder';
import {
  QUIET_FROM_MINUTES,
  forget,
  recordOpened,
  recordSent,
  withoutBackoff,
  type DeliveryState,
} from './limits';
import {
  cancelFirstStep,
  firstStepDueAt,
  firstStepDueNow,
  firstStepHandled,
  firstStepPendingAt,
  firstStepTimeOfDay,
  layFirstStepIfOwed,
  scheduleFirstStep,
  setFirstStepTime,
} from './first-step-push';
import { CHANNEL_ID, ensureNotificationChannel, notificationsAllowed, onNotificationsGranted } from './notifications';
import { layTrialReminder, trialEndingDay } from './offer-pushes';
import { recordOpen } from './opens';
import { reminderEnabled, saveReminderPreference, type Reminder } from './reminder-prefs';
import { daysAway as signalsAway, doneSoFar, signalsFor, trialWeekFor, windowDays, winbackSignals } from './signals';
import type { TrialReason } from './trial-week';
import { STEP_CHECK, stepCheckBlocked, type StepCheckBlocked } from './steps-check';
import {
  ON_FEET_CHECK,
  onFeetCheckBlocked,
  onFeetStreak,
  type OnFeetCheckBlocked,
  type OnFeetHourInput,
} from './on-feet-check';

/** Marks the step check-in, which is not a plan item: no rebuild cancels it
 * and the delivery listener does not count it a second time. */
export const STEP_CHECK_KIND = 'steps-check';
/** The four-hours-on-your-feet push; a tap opens the at-work routine. */
export const ON_FEET_KIND = 'on-feet-check';
/** When today's step check-in went out, so the on-feet push does not follow
 * it within the same couple of hours. */
const STEP_CHECK_AT_KEY = 'notify/step-check-at';

/** Marks every notification this scheduler owns, so a tap can be routed and so
 * the window can be cancelled without touching the offer's own messages. */
export const PLAN_KIND = 'plan-notification';

/** Seven days ahead, refreshed on every open. Comfortably inside the 64 the
 * system will hold, even once the offer flow adds its own two. */
export const WINDOW_DAYS = 7;

const SCHEDULED_KEY = 'notify/scheduled';
/** What the last refresh laid down, with the times it laid them at. */
const LAID_KEY = 'notify/laid';

export function deliveryState(): DeliveryState {
  return readDelivery();
}

type Laid = { id: string; kind: NotificationKind; dateKey: string; at: number };

function laidItems(): Laid[] {
  const raw = kv.getString(LAID_KEY);
  if (raw == null) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Laid[]) : [];
  } catch {
    return [];
  }
}

/** Kinds that ask for a session: the email scheduler's "session" intent. */
const SESSION_KINDS: ReadonlySet<NotificationKind> = new Set(['session', 'plan', 'flare', 'block', 'trial']);

/**
 * The days the window has a session nudge or a retest nudge laid for.
 *
 * Synced with the plan so the email scheduler can stay quiet on a day a push
 * already says the same thing: an email asking for today's first session is
 * skipped when a session push is laid for today, and the test-day email when a
 * retest push is. Read from what was actually laid, not what was planned — a
 * nudge the system refused never rings, and must not silence an email.
 */
export function scheduledPushDates(): { session: string[]; test: string[] } {
  const session = new Set<string>();
  const test = new Set<string>();
  for (const item of laidItems()) {
    if (item.kind === 'retest') test.add(item.dateKey);
    else if (SESSION_KINDS.has(item.kind)) session.add(item.dateKey);
  }
  return { session: [...session].sort(), test: [...test].sort() };
}

/**
 * Counts everything whose moment has passed as delivered.
 *
 * The listener alone could not do this. `addNotificationReceivedListener` fires
 * for a foregrounded app and, on iOS, not for one the system has killed — which
 * is the state a phone spends most of the night in and exactly the state the
 * morning nudge arrives to. Left to the listener, `unopenedStreak` would have
 * stayed at zero forever and the backoff and the pause — the two rules that
 * stop this app nagging someone who has stopped answering — would never once
 * have fired.
 *
 * So delivery is inferred from the calendar instead: anything we scheduled,
 * whose time is behind us, and which is still on the books, went out. Run at
 * the top of an open and *before* the open itself is recorded, so a message
 * that was tapped is counted as delivered and then immediately forgiven by
 * `recordOpened`.
 */
function reconcile(now: number, state: DeliveryState): DeliveryState {
  const laid = laidItems();
  if (laid.length === 0) return state;

  let next = state;
  const pending: Laid[] = [];
  for (const item of laid) {
    if (fireAt(item.dateKey, item.at).getTime() > now) {
      pending.push(item);
      continue;
    }
    // Already counted — a rebuild can re-lay the same slot, and counting it
    // twice would silence the app at twice the intended speed.
    if (next.sentOn.includes(item.dateKey)) continue;
    next = recordSent(next, item.kind, item.dateKey);
  }
  kv.set(LAID_KEY, JSON.stringify(pending));
  return next;
}

/** The identifiers currently on the system's calendar, as we last left it. */
function scheduledIds(): string[] {
  const raw = kv.getString(SCHEDULED_KEY);
  if (raw == null) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export type PlannedItem = {
  kind: NotificationKind;
  dateKey: string;
  /** Minutes past midnight. */
  at: number;
  title: string;
  body: string;
  /** The retest tail. The only second message of a day the app ever sends. */
  followUp?: boolean;
  /** Which of the first week's reasons it is, for a `trial` push. */
  reason?: TrialReason;
  /** What a tap opens, when it is not just the app. */
  open?: 'morning-score';
  /** Days after Day 1 it is for, for the event that says it was laid. */
  dayIndex?: number;
};

/** What `planWindow` is told about the world outside the ladder. */
export type PlanOptions = {
  /** Lay the first week's own pushes (`trial-week.ts`) in place of the
   * ladder's for the days they cover. */
  trialWeek?: boolean;
  /** Dates already spoken for by another push (the first-step morning, the
   * trial's reminder): nothing but the irreplaceable is laid on them. */
  busyDays?: readonly string[];
};

let trialWeekOn: () => boolean = () => false;

/**
 * Says whose first week gets the first week's own pushes, as the app layer
 * judges it (`useDayOneReminder`: somebody with a plan, bought). Asked at every
 * refresh, so the answer is never a render old.
 */
export function trialWeekWhen(on: () => boolean): void {
  trialWeekOn = on;
}

/**
 * What the next week should say, without touching the system.
 *
 * Exported separately from `refresh` so the plan can be inspected — in a test,
 * or from a debug screen — without scheduling anything. The delivery state is
 * advanced *hypothetically* as the week is walked, so the caps apply across the
 * window rather than only against what has already been sent.
 *
 * **Copy is resolved here, at plan time, not at delivery.** iOS is handed
 * finished text and has no way to ask us for it again, so a week already on the
 * calendar keeps the language it was laid down in. What makes that safe rather
 * than a bug is that the whole window is cancelled and rebuilt on every
 * foreground — see `refresh` and `onAppOpen` — so a language change is picked
 * up the next time the app comes forward. The gap is the messages that fire
 * between the switch and that next open; closing it properly means refreshing
 * on the language change itself, which the settings sheet would have to ask
 * for.
 *
 * The language is read once for the window rather than per message, so a
 * preference that changes mid-loop cannot produce a half-translated week.
 */
export function planWindow(now: number = Date.now(), options: PlanOptions = {}): PlannedItem[] {
  const today = currentDay(now);
  const language = getLanguage();
  const busy = new Set(options.busyDays ?? []);
  // A projection, not the real record: these have not been delivered yet, and
  // writing them back would silence the week they are meant to fill.
  let projected = readDelivery();
  const planned: PlannedItem[] = [];

  // The first week's own pushes. Nothing here is projected into the record the
  // ladder reads: three unopened pushes laid a week ahead are not three missed
  // days, and counting them was what made the week run dry by Day 5.
  const trial = options.trialWeek === true ? trialWeekFor(now, today, busy) : [];
  const done = doneSoFar();
  const trialByDate = new Map(trial.map((push) => [push.dateKey, push]));

  for (const dayNumber of windowDays(now, WINDOW_DAYS)) {
    const signals = signalsFor(dayNumber, now, today);
    if (signals.dateKey === currentAudience().restOn) continue;
    const winbackDay = (WINBACK_DAYS as readonly number[]).includes(signals.daysAway);
    const decision = decide(signals, winbackDay ? withoutBackoff(projected) : projected);
    const push = trialByDate.get(signals.dateKey);

    if (push != null) {
      // Only what no other app could say outranks the first week's push.
      const outranks = decision.send && decision.candidate.priority < PRIORITY.retest;
      if (!outranks) {
        planned.push({
          kind: 'trial',
          dateKey: push.dateKey,
          at: push.at,
          ...trialMessage(push, done, SUPPORT_EMAIL, language),
          reason: push.reason,
          open: push.reason === 'score' ? 'morning-score' : undefined,
          dayIndex: push.dayIndex,
        });
        continue;
      }
    }

    if (!decision.send) continue;
    // One push on a morning that already has one: only the irreplaceable adds.
    if (busy.has(signals.dateKey) && decision.candidate.priority > ESSENTIAL_THROUGH) continue;

    const message = messageFor(decision.candidate.kind, signals, language);
    if (message == null) continue;

    planned.push({
      kind: decision.candidate.kind,
      dateKey: signals.dateKey,
      at: decision.candidate.at,
      title: message.title,
      body: message.body,
    });
    projected = recordSent(projected, decision.candidate.kind, signals.dateKey);

    // The single exception to one-a-day, and only ever attached to a retest
    // that actually went out. Appended here rather than routed through the
    // ladder on purpose: it is not a candidate competing for the day, it is a
    // tail on one specific message, and treating it as a row would have let it
    // displace something else on a day the retest was not sent at all.
    if (
      RETEST_FOLLOW_UP &&
      decision.candidate.kind === 'retest' &&
      signals.retestUnstarted &&
      // Never past the evening boundary, whatever the wake time was.
      decision.candidate.at + FOLLOW_UP_HOURS * 60 < QUIET_FROM_MINUTES
    ) {
      planned.push({
        kind: 'retest',
        dateKey: signals.dateKey,
        at: decision.candidate.at + FOLLOW_UP_HOURS * 60,
        title: message.title,
        body: retestFollowUpBody(language),
        followUp: true,
      });
    }
  }

  // The first week's pushes on days past the window's end (it lays seven days
  // from today, they run to Day 8).
  const covered = new Set(planned.map((item) => item.dateKey));
  for (const push of trial) {
    if (covered.has(push.dateKey)) continue;
    planned.push({
      kind: 'trial',
      dateKey: push.dateKey,
      at: push.at,
      ...trialMessage(push, done, SUPPORT_EMAIL, language),
      reason: push.reason,
      open: push.reason === 'score' ? 'morning-score' : undefined,
      dayIndex: push.dayIndex,
    });
  }

  // The 10- and 30-day win-backs lie beyond the window: laid for the day that
  // many days after her last open, when nothing else is known of it.
  const windowEnd = today + WINDOW_DAYS - 1;
  for (const away of WINBACK_DAYS) {
    const dayNumber = today + (away - signalsAway(now));
    if (dayNumber <= windowEnd) continue;
    const signals = winbackSignals(dayNumber, now, today);
    if (busy.has(signals.dateKey)) continue;
    const decision = decide(signals, withoutBackoff(projected));
    if (!decision.send || decision.candidate.kind !== 'winback') continue;
    const message = messageFor('winback', signals, language);
    if (message == null) continue;
    planned.push({
      kind: 'winback',
      dateKey: signals.dateKey,
      at: decision.candidate.at,
      title: message.title,
      body: message.body,
    });
  }

  return planned.sort((a, b) => (a.dateKey === b.dateKey ? a.at - b.at : a.dateKey < b.dateKey ? -1 : 1));
}

/** A stable identifier per slot, so a rebuild replaces rather than duplicates.
 * The follow-up gets its own suffix — sharing the day's id would make the two
 * overwrite each other and only the later one would ever arrive. */
function identifierFor(item: PlannedItem): string {
  return item.followUp === true ? `plan-${item.dateKey}-followup` : `plan-${item.dateKey}`;
}

/** `YYYY-MM-DD` plus minutes past midnight, as a local `Date`. */
function fireAt(dateKey: string, minutes: number): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, Math.floor(minutes / 60), minutes % 60, 0, 0);
}

/**
 * Somebody the plan's nudges are not for yet, as the app layer judges it
 * (`holdPlanNudgesWhile`): asked at every refresh, so the answer is never
 * a render old.
 */
let nudgesHeld: () => boolean = () => false;

/**
 * Holds the plan's window back while `held` answers true.
 *
 * The window was laid for everybody who finished the onboarding, bought or
 * not: a morning "session" nudge, the day-two test and its tail, the evening
 * check-in, up to five in the first week, every one of them opening on the
 * paywall for somebody who had not bought. For the person the Day 1 reminder
 * speaks to (`day-one.ts`: not bought, Day 1 not done) those two are all that
 * is sent, so the app layer holds the window for exactly them. Whatever was
 * already laid is taken back at the next refresh.
 */
export function holdPlanNudgesWhile(held: () => boolean): void {
  nudgesHeld = held;
}

/**
 * Cancel the window and lay down a fresh one.
 *
 * Safe to call as often as the app likes — on launch, on foreground, after a
 * log is written. Everything it does is idempotent, and the cheapest correct
 * thing is to rebuild rather than reason about what changed.
 */
export function refresh(now: number = Date.now()): Promise<PlannedItem[]> {
  const run = refreshQueue.then(() => refreshNow(now), () => refreshNow(now));
  refreshQueue = run.catch(() => undefined);
  return run;
}

export async function setReminderEnabled(kind: Reminder, enabled: boolean, tomorrowMinutes?: number): Promise<void> {
  const before = kind === 'renewal' ? trialEndingDay() : null;
  saveReminderPreference(kind, enabled);
  if (kind === 'renewal') {
    await layTrialReminder();
    if (before === trialEndingDay()) return;
  }
  if (kind === 'morning' && enabled) {
    if (tomorrowMinutes == null) await setFirstStepTime(firstStepTimeOfDay());
    else await scheduleFirstStep(tomorrowMinutes);
  }
  await refresh();
}

/** One refresh at a time: a permission answered and an app coming forward land
 * together, and two windows cancelling and laying over each other leave
 * neither whole. */
let refreshQueue: Promise<unknown> = Promise.resolve();

/** The kinds a laid push may be reported as. A flare, a load warning or a gait
 * note says something about her body, which is never sent. */
const REPORTABLE: ReadonlySet<NotificationKind> = new Set(['trial', 'session', 'retest', 'winback', 'checkin', 'streak', 'block']);

async function refreshNow(now: number): Promise<PlannedItem[]> {
  if (!reminderEnabled('morning')) await cancelFirstStep();
  if (!(await notificationsAllowed())) {
    if (!reminderEnabled('plan')) await clearAll();
    return [];
  }

  // Owed to somebody who said yes after the onboarding: the first-step morning
  // and the trial's reminder, which the purchase no longer asks permission for.
  await layFirstStepIfOwed(now);
  await layTrialReminder(now);

  for (const id of scheduledIds()) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Already delivered or already gone. Either way there is nothing to do,
      // and a failure here must not stop the rest of the window being laid.
    }
  }

  // Cancelled above and not laid again: see `holdPlanNudgesWhile`.
  if (nudgesHeld() || !reminderEnabled('plan')) {
    kv.remove(SCHEDULED_KEY);
    kv.remove(LAID_KEY);
    return [];
  }

  const firstStepAt = firstStepHandled() || firstStepDueNow(now) ? firstStepDueAt() : await firstStepPendingAt();
  const busyDays = [firstStepAt == null ? null : toDateKey(new Date(firstStepAt)), trialEndingDay()].filter(
    (day): day is string => day != null,
  );
  const planned = planWindow(now, { trialWeek: trialWeekOn(), busyDays });
  const laid: string[] = [];
  await ensureNotificationChannel();

  /**
   * When the next session opens — the same `nextSession` Plan and Home show,
   * so a reminder can never offer what the screen it opens still has shut.
   *
   * That is midnight of the next plan day that is not a rest day, and today
   * until today's session is done. Null only when three weeks hold nothing
   * but rest.
   */
  const opensAt = nextSession(now)?.at ?? null;

  for (const item of planned) {
    const when = fireAt(item.dateKey, item.at);

    // Dropped, not moved. A session or test nudge due before the next session
    // opens is about a day whose work is already done — today's, once it is
    // finished — and moving it to the opening would ring at midnight. The next
    // day's own nudge is already in the window.
    if (opensAt != null && (item.kind === 'session' || item.kind === 'retest') && when.getTime() < opensAt) {
      continue;
    }

    // A slot that has already passed today is not moved to tomorrow — it was
    // about today, and a morning nudge delivered at four in the afternoon is a
    // reminder about the wrong day.
    if (when.getTime() <= now) continue;

    const id = identifierFor(item);
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: {
          title: item.title,
          body: item.body,
          sound: item.kind === 'trial' ? true : undefined,
          data: {
            kind: PLAN_KIND,
            notification: item.kind,
            date: item.dateKey,
            ...(item.reason == null ? {} : { reason: item.reason }),
            ...(item.open == null ? {} : { open: item.open }),
          },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
      });
      laid.push(id);
    } catch (error) {
      console.warn('[notify] could not schedule', item.kind, error);
    }
  }

  kv.set(SCHEDULED_KEY, JSON.stringify(laid));
  const onCalendarIds = new Set(laid);
  announceReminders(
    'plan',
    planned
      .filter((item) => item.followUp !== true && REPORTABLE.has(item.kind) && onCalendarIds.has(identifierFor(item)))
      .map((item) => ({ dateKey: item.dateKey, kind: item.kind === 'trial' ? `trial_${item.reason ?? 'plain'}` : item.kind })),
  );
  // Remembered with their times, so the next open can tell what went out while
  // the app was not running. See `reconcile`. Only what was actually laid: a
  // nudge dropped above, or one the system refused, never went out, and
  // counting it as delivered would run the unopened streak up for nothing.
  const onCalendar = new Set(laid);
  kv.set(
    LAID_KEY,
    JSON.stringify(
      planned
        .filter((item) => onCalendar.has(identifierFor(item)))
        .map((item) => ({
          id: identifierFor(item),
          kind: item.kind,
          dateKey: item.dateKey,
          at: item.at,
        })),
    ),
  );
  return planned;
}

/**
 * Everything that happens when the app comes forward.
 *
 * The order matters. The open is recorded first so the check-in cannot fire on
 * a day the user has already turned up for, the unopened counter is cleared
 * next so an engaged user is never backed off, and only then is the window
 * rebuilt against the state those two just changed.
 */
export async function onAppOpen(now: number = Date.now()): Promise<void> {
  const dateKey = toDateKey(new Date(now));
  // Order matters, and this is the order. Anything whose moment has passed is
  // counted first, so the unopened streak is honest; the open then clears it,
  // because being here *is* the answer the streak was asking for; the day is
  // marked so the evening check-in stands down; and only then is the window
  // rebuilt against the state those three just made.
  const reconciled = reconcile(now, readDelivery());
  recordOpen(dateKey);
  writeDelivery(forget(recordOpened(reconciled), dateKey));
  await refresh(now);
}

/**
 * Records that one actually went out.
 *
 * Driven by the delivery listener rather than by the scheduler, because the
 * system decides what is really presented — a device that was off, or a
 * notification the user cleared from Settings, never arrived and must not count
 * against the unopened streak that silences the app.
 */
export function markDelivered(kind: NotificationKind, dateKey: string): void {
  writeDelivery(recordSent(readDelivery(), kind, dateKey));
}

// Said yes to notifications (anywhere: the onboarding, the Day 1 done screen,
// Settings): lay the window at once rather than at the next open.
onNotificationsGranted(() => {
  void refresh();
});

/** Cancels everything this scheduler owns and forgets it. Used when the user
 * turns notifications off — the promise includes stopping when asked. */
export async function clearAll(): Promise<void> {
  kv.remove(LAID_KEY);
  for (const id of scheduledIds()) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Nothing to cancel is the expected outcome, not an error.
    }
  }
  kv.remove(SCHEDULED_KEY);
}

/** For a debug screen: what the ladder would do today, and why. */
export function explainToday(now: number = Date.now()) {
  const today = currentDay(now);
  const signals = signalsFor(today, now, today);
  return { signals, decision: decide(signals, readDelivery()), priority: PRIORITY };
}

/**
 * Cancels whatever of today's plan has not fired yet.
 *
 * For the step check-in: once it has gone out, the evening check-in or streak
 * line still waiting for today would be the day's third message. Removed from
 * both records, so the next open does not count it as delivered.
 */
async function standDownToday(now: number): Promise<void> {
  const today = toDateKey(new Date(now));
  const later = laidItems().filter(
    (item) => item.dateKey === today && fireAt(item.dateKey, item.at).getTime() > now,
  );
  if (later.length === 0) return;
  const gone = new Set(later.map((item) => item.id));
  for (const id of gone) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Already gone.
    }
  }
  kv.set(LAID_KEY, JSON.stringify(laidItems().filter((item) => !gone.has(item.id))));
  kv.set(SCHEDULED_KEY, JSON.stringify(scheduledIds().filter((id) => !gone.has(id))));
}

/**
 * Sends the step check-in if today has earned it.
 *
 * Called after every health refresh, including from a background wake with no
 * screen up. Reads only what is already cached — the health signals and the
 * pain log — so it costs nothing when the answer is no, which is almost always.
 * See `steps-check.ts` for the rules and why this one message may join the
 * morning's.
 */
export async function maybeSendStepCheck(
  now: number = Date.now(),
): Promise<StepCheckBlocked | 'sent' | 'not-allowed' | 'failed'> {
  const date = new Date(now);
  const dateKey = toDateKey(date);
  const signals = healthSignals();
  // Only today's figure. A cache last computed yesterday would otherwise send
  // yesterday's total the moment the new day's first wake arrives.
  const stepsToday = signals.asOf === dateKey ? signals.stepsToday : null;
  const entries = painEntriesOn(currentDay(now));
  // Settled first, as an open does: the morning line has usually fired by now
  // without the app being opened, and it has to be on the record before this
  // one joins it — otherwise the day is counted once and the unopened streak
  // runs one short.
  const delivery = reconcile(now, readDelivery());
  writeDelivery(delivery);

  const blocked = stepCheckBlocked({
    stepsToday,
    mark: STEP_CHECK_MARK,
    dateKey,
    minuteOfDay: date.getHours() * 60 + date.getMinutes(),
    now,
    delivery,
    lastCheckInAt: entries.length > 0 ? entries[entries.length - 1].at : null,
  });
  if (blocked != null) return blocked;
  if (!(await notificationsAllowed())) return 'not-allowed';

  // Recorded before the await, so two wakes landing together cannot both send.
  writeDelivery(recordSent(delivery, STEP_CHECK, dateKey));
  const message = stepsCheckMessage(stepsToday ?? 0, getLanguage());
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `steps-${dateKey}`,
      content: {
        title: message.title,
        body: message.body,
        data: { kind: STEP_CHECK_KIND, date: dateKey },
      },
      trigger: null,
    });
  } catch (error) {
    // Give the day back, so a later wake can try again.
    writeDelivery(delivery);
    console.warn('[notify] step check-in failed', error);
    return 'failed';
  }
  kv.set(STEP_CHECK_AT_KEY, String(now));
  await standDownToday(now);
  return 'sent';
}

/**
 * The four-hours-on-your-feet push, decided from today's hours (Health's, or
 * CoreMotion's when Health has none). Called on every Health wake and from
 * the background task; does nothing while the app is in front, where the
 * person is looking at Walkito already.
 */
export async function maybeSendOnFeetCheck(
  hours: readonly OnFeetHourInput[],
  now: number = Date.now(),
  appActive = false,
): Promise<OnFeetCheckBlocked | 'sent' | 'not-allowed' | 'failed' | 'in-app'> {
  if (appActive) return 'in-app';
  const date = new Date(now);
  const dateKey = toDateKey(date);
  if (dateKey === currentAudience().restOn) return 'not-allowed';
  const delivery = reconcile(now, readDelivery());
  writeDelivery(delivery);
  const stepCheckAt = Number(kv.getString(STEP_CHECK_AT_KEY) ?? 0);
  const blocked = onFeetCheckBlocked({
    hours,
    dateKey,
    minuteOfDay: date.getHours() * 60 + date.getMinutes(),
    now,
    delivery,
    stepCheckAt: stepCheckAt > 0 && toDateKey(new Date(stepCheckAt)) === dateKey ? stepCheckAt : null,
  });
  if (blocked != null) return blocked;
  if (!(await notificationsAllowed())) return 'not-allowed';

  writeDelivery(recordSent(delivery, ON_FEET_CHECK, dateKey));
  const message = onFeetMessage(onFeetStreak(hours, now), getLanguage());
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `on-feet-${dateKey}`,
      content: {
        title: message.title,
        body: message.body,
        data: { kind: ON_FEET_KIND, date: dateKey },
      },
      trigger: null,
    });
  } catch (error) {
    writeDelivery(delivery);
    console.warn('[notify] on-feet check failed', error);
    return 'failed';
  }
  return 'sent';
}

/** Development only (`?previewOnFeet`): the on-feet push in five seconds,
 * with four hours behind it, whatever today held. */
export async function devPreviewOnFeet(): Promise<void> {
  if (!__DEV__) return;
  await ensureNotificationChannel();
  const message = onFeetMessage(4, getLanguage());
  await Notifications.scheduleNotificationAsync({
    identifier: 'on-feet-preview',
    content: { title: message.title, body: message.body, data: { kind: ON_FEET_KIND } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL_ID },
  });
}
