import * as healthTypes from '@kingstinct/react-native-healthkit/types';
import { afterEach, beforeEach, expect, mock, setSystemTime, test } from 'bun:test';

import { suggestedWorkoutTime as androidTime } from './workout-time.android';

const { AuthorizationRequestStatus, WorkoutActivityType: Sport } = healthTypes;
const status = mock(async () => AuthorizationRequestStatus.unnecessary);
const request = mock(async () => true);
const query = mock(async (): Promise<ReturnType<typeof workout>[]> => []);
mock.module('@kingstinct/react-native-healthkit', () => ({
  ...healthTypes,
  isHealthDataAvailable: () => true,
  getRequestStatusForAuthorization: status,
  requestAuthorization: request,
  queryWorkoutSamples: query,
  queryStatisticsForQuantity: mock(),
  saveCategorySample: mock(),
  saveWorkoutSample: mock(),
}));
const { suggestedWorkoutTime } = await import('./workout-time');

const now = new Date(2026, 4, 31, 18);
const sundays = [10, 17, 24];

function workout(day: number, hour = 7, minute = 0, workoutActivityType = Sport.running) {
  const startDate = new Date(2026, 4, day, hour, minute);
  const endDate = new Date(2026, 4, day, hour, minute + 40);
  return { startDate, endDate, workoutActivityType };
}

beforeEach(() => {
  setSystemTime(now);
  status.mockClear();
  query.mockClear();
});

afterEach(() => {
  setSystemTime();
  expect(request).not.toHaveBeenCalled();
});

test('unsupported moments and Android do not touch HealthKit', async () => {
  expect(await suggestedWorkoutTime('at_work')).toBeNull();
  expect(await androidTime('pre_run')).toBeNull();
  expect(status).not.toHaveBeenCalled();
  expect(query).not.toHaveBeenCalled();
});

test('never reads before the permission sheet has already been answered', async () => {
  status.mockResolvedValueOnce(AuthorizationRequestStatus.shouldRequest)
    .mockResolvedValueOnce(AuthorizationRequestStatus.shouldRequest);
  expect(await suggestedWorkoutTime('pre_run')).toBeNull();
  expect(query).not.toHaveBeenCalled();
});

test('an older grant suffices; scope the query to this sport and four local weeks', async () => {
  status.mockResolvedValueOnce(AuthorizationRequestStatus.shouldRequest);
  query.mockResolvedValueOnce(sundays.map((day) => workout(day)));
  expect(await suggestedWorkoutTime('pre_run')).toEqual({ days: [0], minutes: 420 });
  expect(query).toHaveBeenCalledWith({
    limit: 0,
    filter: {
      workoutActivityType: Sport.running,
      date: { startDate: new Date(2026, 4, 3, 18), endDate: now },
    },
  });
});

test('no data or a failed read gives no suggestion', async () => {
  expect(await suggestedWorkoutTime('pre_run')).toBeNull();
  query.mockRejectedValueOnce(new Error('locked'));
  expect(await suggestedWorkoutTime('post_run')).toBeNull();
});

test('use the local start or end, even across midnight', async () => {
  const runs = sundays.map((day) => workout(day - 1, 23, 45));
  query.mockResolvedValueOnce(runs).mockResolvedValueOnce(runs);
  expect(await suggestedWorkoutTime('pre_run')).toEqual({ days: [6], minutes: 1425 });
  expect(await suggestedWorkoutTime('post_run')).toEqual({ days: [0], minutes: 25 });
});

test('gym is strength training, football is soccer and tennis is not table tennis', async () => {
  const records = sundays.flatMap((day, i) => [
    workout(day, 8, 0, i === 1 ? Sport.functionalStrengthTraining : Sport.traditionalStrengthTraining),
    workout(day, 9, 0, Sport.soccer),
    workout(day, 10, 0, Sport.americanFootball),
    workout(day, 11, 0, Sport.tennis),
    workout(day, 12, 0, Sport.tableTennis),
  ]);
  query.mockResolvedValueOnce(records).mockResolvedValueOnce(records).mockResolvedValueOnce(records);
  expect(await suggestedWorkoutTime('pre_gym')).toEqual({ days: [0], minutes: 480 });
  expect(await suggestedWorkoutTime('pre_football')).toEqual({ days: [0], minutes: 540 });
  expect(await suggestedWorkoutTime('pre_tennis')).toEqual({ days: [0], minutes: 660 });
});

test('a weekday needs three distinct dates in range, not duplicate or invalid records', async () => {
  query.mockResolvedValueOnce([
    workout(3), workout(10), workout(10), workout(24), workout(38),
    { ...workout(17), endDate: new Date(NaN) },
    workout(11), workout(18),
  ]);
  expect(await suggestedWorkoutTime('pre_run')).toBeNull();
});

test('recurring days share one median, each date weighted once; ignore a one-off day', async () => {
  query.mockResolvedValueOnce([
    workout(11), workout(11), workout(11), workout(18), workout(25),
    workout(10, 7, 10), workout(17, 7, 10), workout(24, 7, 15), workout(26, 15),
  ]);
  expect(await suggestedWorkoutTime('pre_run')).toEqual({ days: [0, 1], minutes: 425 });
});

test('no guess for conflicting times on the same weekday or between recurring weekdays', async () => {
  const mornings = sundays.map((day) => workout(day));
  query.mockResolvedValueOnce([...mornings, workout(31, 7, 31)]);
  expect(await suggestedWorkoutTime('pre_run')).toBeNull();
  query.mockResolvedValueOnce([...mornings, ...sundays.map((day) => workout(day + 1, 17))]);
  expect(await suggestedWorkoutTime('pre_run')).toBeNull();
  query.mockResolvedValueOnce([...mornings, workout(10, 16)]);
  expect(await suggestedWorkoutTime('pre_run')).toBeNull();
});
