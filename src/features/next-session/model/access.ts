import { getIntake, useIntake } from '@/entities/profile';
import { accessAt, lookingAround, purchases, useEntitled, useLookingAround } from '@/entities/purchase';
import { currentZones, useZones } from '../zones';

export function useReminderAccess() {
  return { intake: useIntake(), zones: useZones(), entitled: useEntitled(), looking: useLookingAround() };
}

export function reminderAccess(start?: number) {
  const intake = getIntake();
  return {
    intake,
    zones: currentZones(intake),
    entitled: purchases.entitled() && (start == null || accessAt(start)),
    looking: lookingAround(),
  };
}
