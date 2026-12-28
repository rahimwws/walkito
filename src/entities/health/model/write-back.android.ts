import { healthAccess, healthConnect } from './health.android';
import { writeOnce, type SessionRecord } from './session-ledger';

/**
 * Finished sessions, written to Health Connect — the Android side of
 * `write-back.ts`, with the same ledger so a session is written once.
 *
 * Health Connect has no mindful-minutes record, so a recovery day goes in as
 * stretching rather than as a workout, for the same reason iOS keeps it out of
 * the Move ring: rolling a foot on the floor is not exercise.
 */
const CALISTHENICS = 13;
const STRETCHING = 71;

export async function saveSessionToHealth(session: SessionRecord): Promise<boolean> {
  const hc = healthConnect();
  if (hc == null || (await healthAccess()) === 'never') return false;
  return writeOnce(session, async () => {
    const ids = await hc.insertRecords([
      {
        recordType: 'ExerciseSession',
        exerciseType: session.recovery ? STRETCHING : CALISTHENICS,
        title: 'Walkito',
        startTime: session.startedAt.toISOString(),
        endTime: session.endedAt.toISOString(),
      },
    ]);
    return ids.length > 0;
  });
}
