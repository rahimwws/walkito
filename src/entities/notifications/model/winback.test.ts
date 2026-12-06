import { describe, expect, test } from 'bun:test';

import { decide, WINBACK_DAYS, type DaySignals } from './ladder';
import { EMPTY_DELIVERY, recordSent, withoutBackoff } from './limits';
import { firstStepOwed } from './first-step';

function restDay(daysAway: number): DaySignals {
  return {
    dateKey: '2026-12-09',
    dayNumber: 4,
    wakeAt: 7 * 60 + 15,
    painYesterday: null,
    painRecently: false,
    stepRatio: null,
    stepsYesterday: null,
    asymmetryDays: 0,
    loadAdjusted: false,
    planChanged: false,
    planReason: null,
    isRetest: false,
    retestUnstarted: false,
    opensBlock: null,
    hasSession: false,
    minutes: 0,
    kind: null,
    maintenance: false,
    painLoggedToday: true,
    openedAppToday: true,
    streak: 0,
    freezeUsedThisWeek: false,
    daysAway,
  };
}

/** Three pushes laid for the days before, none yet opened: what the window
 * projects when it walks to the day a win-back is due. */
const projectedThreeUnopened = ['2026-12-06', '2026-12-07', '2026-12-08'].reduce(
  (state, day) => recordSent(state, 'session', day),
  EMPTY_DELIVERY,
);

describe('win-backs at 3, 10 and 30 days away', () => {
  test('the projected backoff would have kept the 3-day one from ever being laid', () => {
    expect(projectedThreeUnopened.unopenedStreak).toBe(3);
    const decision = decide(restDay(3), projectedThreeUnopened);
    // Week of two, two already counted by the cap's own arithmetic: blocked.
    expect(decision.send).toBe(false);
  });

  test('judged without the projected backoff it fires, on each of its three days', () => {
    for (const away of WINBACK_DAYS) {
      const decision = decide(restDay(away), withoutBackoff(projectedThreeUnopened));
      expect(decision).toMatchObject({ send: true, candidate: { kind: 'winback' } });
    }
  });

  test('no other day away says it', () => {
    for (const away of [0, 1, 2, 4, 9, 11, 29]) {
      expect(decide(restDay(away), withoutBackoff(projectedThreeUnopened)).send).toBe(false);
    }
  });

  test('still silent through the evening quiet', () => {
    const late = { ...restDay(10), wakeAt: 22 * 60 };
    expect(decide(late, EMPTY_DELIVERY).send).toBe(false);
  });
});

describe('permission granted late', () => {
  const morning = new Date(2026, 11, 7, 7, 0).getTime();
  const evening = new Date(2026, 11, 6, 20, 0).getTime();

  test('the first-step morning is still owed the evening before, when nothing is waiting', () => {
    expect(firstStepOwed(evening, morning, false, false)).toBe(true);
  });

  test('not when one is already waiting, already shown, or never kept', () => {
    expect(firstStepOwed(evening, morning, false, true)).toBe(false);
    expect(firstStepOwed(evening, morning, true, false)).toBe(false);
    expect(firstStepOwed(evening, null, false, false)).toBe(false);
  });

  test('not once its moment is past or too near to be worth laying', () => {
    expect(firstStepOwed(morning + 60_000, morning, false, false)).toBe(false);
    expect(firstStepOwed(morning - 5 * 60_000, morning, false, false)).toBe(false);
  });
});
