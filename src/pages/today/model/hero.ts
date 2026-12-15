/**
 * The one thing Home asks of somebody now: pure, so the rule is tested.
 *
 * - `resume`: the free first session was left half-done: carry on.
 * - `day1`: nothing on record yet: the two free minutes, on any day, a rest
 *   day included.
 * - `plan`: a subscriber's session for today, or the test.
 * - `firstSteps`: the free morning routine (everybody's, bought or not): what
 *   a subscriber does on a rest day or after the session, and what somebody
 *   who has not bought is given each morning, once the day's session (the
 *   free first one included) is not already behind them.
 * - `done`: today is done; nothing to press, tomorrow is named.
 */
export type HeroKind = 'resume' | 'day1' | 'plan' | 'firstSteps' | 'done';

export type HeroFacts = {
  entitled: boolean;
  /** Sessions on record: 0 until the first one is filed. */
  sessionCount: number;
  /** A first session left half-done. */
  resumable: boolean;
  afterFirstDay?: boolean;
  /** Today's plan session is done, or the plan rests today. */
  planOff: boolean;
  /** The first-steps routine was finished today. */
  firstStepsToday: boolean;
  /** Any session was finished today, the free first one included. */
  sessionToday: boolean;
  afterRating?: boolean;
  planInProgress?: boolean;
  testToday?: boolean;
};

export function heroOf(facts: HeroFacts): HeroKind {
  if (facts.sessionCount === 0) {
    if (facts.resumable) return 'resume';
    if (facts.firstStepsToday) return 'done';
    if (facts.entitled || !facts.afterFirstDay) return 'day1';
  }
  if (facts.entitled && !facts.planOff && (facts.testToday || facts.planInProgress)) return 'plan';
  if (facts.sessionToday && (facts.planOff || facts.afterRating)) return 'done';
  if (facts.afterRating && !facts.firstStepsToday) return 'firstSteps';
  if (facts.entitled && !facts.planOff) return 'plan';
  if (!facts.entitled && facts.sessionToday) return 'done';
  return facts.firstStepsToday ? 'done' : 'firstSteps';
}

export function freeStartOf({ hero, looking, gentle, state }: {
  hero: HeroKind;
  looking: boolean;
  gentle: boolean;
  state: 'pending' | 'quiet' | null;
}) {
  const quiet = looking && state != null;
  const start = quiet && !gentle && hero === 'day1';
  return { quiet, start, ask: start && state === 'pending' };
}
