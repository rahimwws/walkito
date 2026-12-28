import * as types from '@kingstinct/react-native-healthkit/types';
import { expect, mock } from 'bun:test';

const { AuthorizationRequestStatus: status } = types;
const request = mock(async () => true);
const workout = mock(async () => {});
const mindful = mock(async (): Promise<object | undefined> => ({}));
const check = mock(async () => status.shouldRequest);
const available = mock(() => true);
mock.module('@kingstinct/react-native-healthkit', () => ({
  ...types,
  isHealthDataAvailable: available,
  getRequestStatusForAuthorization: check,
  requestAuthorization: request,
  queryStatisticsForQuantity: async () => ({ sumQuantity: { quantity: 300 } }),
  saveCategorySample: mindful,
  saveWorkoutSample: workout,
}));

const ios = await import('@/entities/health/model/health');
const { saveSessionToHealth } = await import('@/entities/health/model/write-back');
const shift = (hour: number) => ({
  startedAt: new Date(2026, 11, 28, hour),
  endedAt: new Date(2026, 11, 28, hour, 3),
  recovery: false,
});
const first = shift(10);
available.mockReturnValueOnce(false);
expect((await ios.connectHealth()).outcome).toBe('unavailable');
expect(await ios.healthAccess()).toBe('never');
expect(await saveSessionToHealth(first)).toBe(false);
expect(workout).not.toHaveBeenCalled();
expect(request).not.toHaveBeenCalled();
expect((await ios.connectHealth()).outcome).toBe('ready');
expect(request).toHaveBeenCalledWith({
  toRead: ['HKQuantityTypeIdentifierStepCount', 'HKCategoryTypeIdentifierAppleStandHour'],
  toShare: ['HKWorkoutTypeIdentifier', 'HKCategoryTypeIdentifierMindfulSession'],
});

check.mockResolvedValue(status.unnecessary);
expect(await ios.healthAccess()).toBe('current');
await ios.connectHealth();
check.mockResolvedValueOnce(status.shouldRequest);
expect(await ios.healthAccess()).toBe('outdated');
expect(check).toHaveBeenLastCalledWith({
  toRead: ['HKQuantityTypeIdentifierStepCount'],
  toShare: ['HKWorkoutTypeIdentifier', 'HKCategoryTypeIdentifierMindfulSession'],
});
check.mockResolvedValueOnce(status.shouldRequest);
await ios.connectHealth();
expect(request).toHaveBeenCalledTimes(1);
expect(await Promise.all([saveSessionToHealth(first), saveSessionToHealth(first)])).toEqual([true, false]);
expect(await saveSessionToHealth({ ...first, endedAt: new Date(2026, 11, 28, 10, 5) })).toBe(false);
expect(await saveSessionToHealth(shift(15))).toBe(true);
expect(workout).toHaveBeenCalledTimes(2);
expect(workout).toHaveBeenCalledWith(types.WorkoutActivityType.other, [], first.startedAt, first.endedAt, undefined, { HKWorkoutBrandName: 'Walkito' });
const recovery = { ...shift(18), recovery: true };
mindful.mockRejectedValueOnce(new Error('locked'));
expect(await saveSessionToHealth(recovery)).toBe(false);
mindful.mockResolvedValueOnce(undefined);
expect(await saveSessionToHealth(recovery)).toBe(false);
expect(await saveSessionToHealth(recovery)).toBe(true);
expect(mindful).toHaveBeenCalledWith('HKCategoryTypeIdentifierMindfulSession', types.CategoryValueNotApplicable.notApplicable, recovery.startedAt, recovery.endedAt);

const permission = mock(async () => []);
const grants = mock(async (): Promise<unknown[]> => []);
const insert = mock(async () => ['saved']);
mock.module('react-native', () => ({ TurboModuleRegistry: { get: () => ({}) } }));
mock.module('react-native-health-connect', () => ({
  getSdkStatus: async () => 1,
  SdkAvailabilityStatus: { SDK_AVAILABLE: 1 },
  initialize: async () => true,
  getGrantedPermissions: grants,
  requestPermission: permission,
  insertRecords: insert,
}));
const android = await import('@/entities/health/model/health.android');
const { saveSessionToHealth: saveAndroid } = await import('@/entities/health/model/write-back.android');
const { kv } = await import('@/shared/lib/storage');
expect(await android.healthAccess()).toBe('never');
await android.requestHealthAccess();
expect(permission).toHaveBeenCalledWith([
  { accessType: 'read', recordType: 'Steps' },
  { accessType: 'write', recordType: 'ExerciseSession' },
]);
expect(await android.healthAccess()).toBe('current');
kv.remove('health/connect-asked');
grants.mockResolvedValue([{ accessType: 'write', recordType: 'ExerciseSession' }]);
await android.requestHealthAccess();
expect(permission).toHaveBeenCalledTimes(1);
expect(await saveAndroid(shift(11))).toBe(true);
expect(await saveAndroid(shift(11))).toBe(false);
expect(await saveAndroid(shift(14))).toBe(true);
expect(insert).toHaveBeenCalledTimes(2);
