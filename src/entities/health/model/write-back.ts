import {
  CategoryValueNotApplicable,
  WorkoutActivityType,
  saveCategorySample,
  saveWorkoutSample,
} from '@kingstinct/react-native-healthkit';

import { healthAccess } from './health';
import { writeOnce, type SessionRecord } from './session-ledger';

/**
 * Files a finished session in Health.
 *
 * Call only on genuine completion — never on open, never on skip. A workout
 * written when someone pressed play and walked away is a lie in the one app
 * they did not choose to be lied to in.
 *
 * Never throws and never reports. If Health is unavailable, the write scope was
 * denied, or the save fails, the user is told nothing: they finished their
 * session, which is the thing they actually did, and a red banner about a
 * background sync would make a success look like a failure.
 */
export async function saveSessionToHealth(session: SessionRecord): Promise<boolean> {
  if ((await healthAccess()) === 'never') return false;
  return writeOnce(session, async () => {
    if (session.recovery) {
      const sample = await saveCategorySample(
        'HKCategoryTypeIdentifierMindfulSession',
        // A mindful session carries no value of its own — the enum's single
        // member is literally "not applicable". Re-exported under this longer
        // name at the package root; the bare `CategoryValue` is a type there,
        // not a value.
        CategoryValueNotApplicable.notApplicable,
        session.startedAt,
        session.endedAt,
      );
      return sample != null;
    } else {
      await saveWorkoutSample(
        // `other`, and an enum member rather than the string the spec sketched:
        // this argument is `HKWorkoutActivityType`, which is numeric. There is
        // no HealthKit activity type for foot rehab, and picking a nearby one
        // ("flexibility", "strength") would tell Health something we do not
        // know.
        WorkoutActivityType.other,
        [],
        session.startedAt,
        session.endedAt,
        undefined,
        // What makes it show up as Walkito rather than as an anonymous "Other".
        { HKWorkoutBrandName: 'Walkito' },
      );
      return true;
    }
  });
}
