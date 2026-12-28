import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { goals, milestoneOwed, retestResults, sessions, usePlanVersion, useStreak, type Goal } from '@/entities/program';
import { programmeHistoryStart } from '@/entities/programme';
import {
  THIRD_SESSION,
  askAtThirdSession,
  askForReview,
  countAppOpens,
  reviewHeld,
  reviewNow,
  takeQueuedReview,
  thirdOpenAsked,
  useReviewHeld,
  useReviewQueued,
  type ReviewWin,
} from '@/shared/lib/review';
import { useSplashRevealed } from '@/shared/ui/splash';

/**
 * The first win worth asking about, or null — section 6 of the plan spec:
 * a test that came back better than the one before, morning pain two points
 * down from where it started, or a seven-day streak.
 */
export function reviewWin(streak: number, all: readonly Goal[], tests: ReturnType<typeof retestResults>): ReviewWin | null {
  if (tests.length >= 2) {
    const [a, b] = [tests[tests.length - 2], tests[tests.length - 1]];
    const better =
      Math.min(b.calf.left, b.calf.right) > Math.min(a.calf.left, a.calf.right) ||
      b.arch.left > a.arch.left ||
      b.balance.left > a.balance.left;
    if (better) return 'test-improved';
  }
  const pain = all.find((g) => g.type === 'pain_free_mornings');
  if (pain?.baseline != null && pain.current != null && pain.baseline - pain.current >= 2) return 'pain-down';
  if (streak === 7) return 'streak-7';
  return null;
}

/** Asks Apple for a review at a win. Never before onboarding is finished,
 * only in front, and never over the app's own celebration: a streak of seven
 * is a milestone sheet first, and the prompt comes once it has closed. */
export function useReviewAtWin(onboarded: boolean): void {
  const streak = useStreak();
  const held = useReviewHeld();
  useEffect(() => {
    // Home holds it while the milestone's sheet is up (`holdReview`). A
    // milestone still owed is read here as well: at a cold start this asks
    // before Home has mounted to hold it. Once it is shown and closed, the
    // hold's release runs this again.
    if (!onboarded || reviewHeld() || milestoneOwed(streak.current) || AppState.currentState !== 'active') return;
    const win = reviewWin(streak.current, goals(), retestResults());
    if (win != null) void askForReview(win);
  }, [onboarded, streak.current, held]);
}

/** How long the app is in front, ready, before the prompt: long enough for
 * the screen to have arrived and been looked at. */
const THIRD_SESSION_DELAY_MS = 2500;

/**
 * Apple's review prompt after the third finished session, once ever: a win
 * she made herself, not the third time the app was opened.
 *
 * Counts the sessions on record (`sessions()`: plan, test, library and quick
 * alike) and asks only when `ready`: Home and the tabs are theirs, with
 * nothing of the first run over them. Never during onboarding, the setup after
 * the purchase, the "Day 1" card or the tour, the offer over Home, a session's
 * own done screen (it holds the prompt while it is up) or a streak milestone's
 * sheet (`holdReview`); a session that lands on one of those waits for the
 * first moment after it that is ready. Asked 2.5 s in, and not at all if
 * `ready` drops before then. The 120-day gap in `askForReview` still holds.
 */
export function useReviewOnThirdSession(ready: boolean): void {
  const planVersion = usePlanVersion();
  const finished = useMemo(
    () => {
      const started = programmeHistoryStart();
      return sessions().filter(session => session.completedAt >= started).length;
    },
    // The session list is a store read in place; its version is what moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [planVersion],
  );
  const revealed = useSplashRevealed();
  /** The app's own celebration is up or about to rise: the prompt waits. */
  const held = useReviewHeld();
  const streak = useStreak();
  // In front, not merely mounted: the root also mounts for HealthKit's
  // background relaunches.
  const [front, setFront] = useState(AppState.currentState === 'active');
  useEffect(() => countAppOpens(), []);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => setFront(next === 'active'));
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!ready || held || !front || !revealed || finished < THIRD_SESSION || thirdOpenAsked()) return undefined;
    const timer = setTimeout(() => {
      // A milestone owed rises on Home within this delay and holds it; one
      // that has not risen yet must not be landed on either.
      if (!reviewHeld() && !milestoneOwed(streak.current)) void askAtThirdSession(finished);
    }, THIRD_SESSION_DELAY_MS);
    return () => clearTimeout(timer);
  }, [ready, held, front, revealed, finished, streak.current]);
}

/** How long after the note closes the sheet rises: the next screen's arrival, settled. */
const QUEUED_DELAY_MS = 900;

/**
 * Raises the rating the user asked for in the founders' note, once the screen
 * after it is up. At the end of onboarding that waits for `onboarded` to flip,
 * which is what swaps the tree for Home or the paywall; from Profile's preview
 * of the note it is immediate.
 */
export function useQueuedReview(onboarded: boolean): void {
  const queued = useReviewQueued();
  useEffect(() => {
    if (!queued || !onboarded) return;
    const timer = setTimeout(() => {
      if (takeQueuedReview()) void reviewNow();
    }, QUEUED_DELAY_MS);
    return () => clearTimeout(timer);
  }, [queued, onboarded]);
}
