import {
  AuthorizationRequestStatus,
  getRequestStatusForAuthorization,
  isHealthDataAvailable,
  queryStatisticsForQuantity,
  requestAuthorization,
} from '@kingstinct/react-native-healthkit';

import { EMPTY_SUMMARY, type HealthAccess, type HealthConnection, type HealthSummary } from './health-types';

export const WRITE_TYPES = ['HKWorkoutTypeIdentifier', 'HKCategoryTypeIdentifierMindfulSession'] as const;
export const SUMMARY_FIELDS = ['steps'] as const;
export const READ_TYPES = ['HKQuantityTypeIdentifierStepCount', 'HKCategoryTypeIdentifierAppleStandHour'] as const;

export {
  EMPTY_SUMMARY,
  type HealthAccess,
  type HealthConnection,
  type HealthOutcome,
  type HealthSummary,
} from './health-types';

/** HealthKit is iOS-only, and absent on iPad and the simulator's older
 * runtimes. Everything below is written to degrade to nulls rather than throw,
 * because a permission screen that red-screens is worse than one that quietly
 * offers to skip. */
export function healthAvailable(): boolean {
  try {
    return isHealthDataAvailable();
  } catch {
    return false;
  }
}

/**
 * Opens Apple's permission sheet.
 *
 * Resolves true if the sheet was presented and dismissed — *not* if the user
 * granted anything. Apple deliberately does not tell an app which read
 * permissions were denied, so that the app cannot pressure the user about it.
 * Treat a `true` here as "we asked", never as "we have data", and let the
 * query below be the thing that finds out.
 */
export async function requestHealthAccess(): Promise<boolean> {
  if (!healthAvailable()) return false;
  if ((await healthAccess()) !== 'never') return true;
  try {
    // Read and write in one sheet, deliberately. Apple presents whatever is
    // asked for as a single list, and a second prompt raised later — after the
    // user has already decided how they feel about this app reading their
    // health data — converts far worse than one more row on a sheet they are
    // already reading.
    const asked = await requestAuthorization({ toRead: READ_TYPES, toShare: WRITE_TYPES });
    if (asked) {
      for (const listener of askedListeners) listener();
    }
    return asked;
  } catch {
    return false;
  }
}

/**
 * Where the permission question stands.
 *
 * - `never`: Apple's sheet has not been shown. Nothing may be read, and a
 *   background observer registered now would be registered against types the
 *   app has no access to.
 * - `current`: asked, with the list as it is today.
 * - `outdated`: asked before stand hours were included.
 *
 * Says nothing about what was *granted* — Apple will not tell anyone that.
 */
export async function healthAccess(): Promise<HealthAccess> {
  if (!healthAvailable()) return 'never';
  try {
    const now = await getRequestStatusForAuthorization({
      toRead: READ_TYPES,
      toShare: WRITE_TYPES,
    });
    if (now === AuthorizationRequestStatus.unnecessary) return 'current';
    const before = await getRequestStatusForAuthorization({
      toRead: ['HKQuantityTypeIdentifierStepCount'],
      toShare: WRITE_TYPES,
    });
    return before === AuthorizationRequestStatus.unnecessary ? 'outdated' : 'never';
  } catch {
    return 'never';
  }
}

const askedListeners = new Set<() => void>();

/**
 * Called after Apple's sheet has been answered, from wherever it was raised.
 *
 * The pipeline is mounted at the root, long before onboarding reaches the
 * Health step, so on a fresh install it starts with nothing to observe. This is
 * how it learns the question has been answered without the onboarding screen
 * having to know the pipeline exists.
 */
export function onHealthAsked(listener: () => void): () => void {
  askedListeners.add(listener);
  return () => {
    askedListeners.delete(listener);
  };
}

/**
 * Ask, then read, and say which of the four things happened.
 *
 * One call rather than the two the screen used to make, because the outcome is
 * a function of both halves and neither half can name it alone: the request
 * knows whether it was refused, and only the read knows whether anything came
 * back. Deciding that here keeps the rule in the entity that owns HealthKit
 * instead of in the screen that draws it.
 */
export async function connectHealth(now = Date.now()): Promise<HealthConnection> {
  if (!healthAvailable()) return { outcome: 'unavailable', summary: EMPTY_SUMMARY };

  const asked = await requestHealthAccess();
  if (!asked) return { outcome: 'declined', summary: EMPTY_SUMMARY };

  const summary = await readTodaySummary(now);
  return { outcome: summary.steps != null ? 'ready' : 'empty', summary };
}

function startOfToday(now: number): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function readTodaySummary(now = Date.now()): Promise<HealthSummary> {
  if (!healthAvailable()) return EMPTY_SUMMARY;
  const filter = { date: { startDate: startOfToday(now), endDate: new Date(now) } };
  try {
    const result = await queryStatisticsForQuantity('HKQuantityTypeIdentifierStepCount', ['cumulativeSum'], { filter });
    const steps = result.sumQuantity?.quantity;
    return { ...EMPTY_SUMMARY, steps: typeof steps === 'number' && Number.isFinite(steps) ? Math.round(steps) : null };
  } catch {
    return EMPTY_SUMMARY;
  }
}
