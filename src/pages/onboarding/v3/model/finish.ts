import { saveSelfCheck, setFootCheckMeasured } from '@/entities/foot-check';
import { setBilateral } from '@/entities/health';
import { scheduleFirstStep, setWakeMinutes, wakeMinutes, withholdOfferPushes } from '@/entities/notifications';
import { armOffer } from '@/entities/offer';
import { saveIntake, saveStory, setProfileName } from '@/entities/profile';
import { logPain, planSettings, seedPlanSettings, startProgram, todayDayNumber } from '@/entities/program';
import { armSetup, completeOnboarding, markFirstSession } from '@/entities/session';
import { track } from '@/shared/lib/analytics';
import { logAppsFlyerEvent } from '@/shared/lib/appsflyer';

import { webLeadSeated } from '../../model/web-lead';

import { outcomeOf } from './outcome';
import { clearV3Progress } from './progress';
import type { V3Answers } from './steps';

/**
 * The end of the v3 onboarding: her answers kept, the plan she was shown
 * started, the offer armed, the screens after the first purchase owed, and
 * the root's guard flipped, which takes the onboarding away and puts the
 * paywall in its place.
 *
 * It writes what the classic flow's `commit()` and `finish()` write, through
 * the same entity functions and in the same order, from `outcomeOf` (the
 * part that is tested). Where it differs, it is on purpose:
 *
 * - **The reminder follows the wake time she gave**, and that time is kept
 *   as hers (`setWakeMinutes`). The classic flow read the reminder from the
 *   phone's stored default before it had asked.
 * - **No "Try the first 2 minutes" in front of the plans.** v3 has no move
 *   inside the onboarding, so nothing is filed as Day 1 and the first
 *   session is marked passed on (`declined`, the value that screen itself
 *   writes): the paywall opens on the plans. Home's "Day 1" card still
 *   offers the session after "Not now".
 * - **No Lock Screen resume activity**: v3 lays none.
 *
 * Call it once; the engine guards against a second tap.
 */
export function finishOnboardingV3(answers: V3Answers): void {
  const outcome = outcomeOf(answers);

  // What she told us, and the plan built from it.
  saveIntake(outcome.intake);
  startProgram(outcome.plan);
  if (outcome.wake != null) setWakeMinutes(outcome.wake);
  const settings = seedPlanSettings(outcome.settings);
  // A web buyer from a seated ad (`web-lead.ts`). Not waited on: the read can
  // be slow or fail, and the plan is rebuilt when it answers.
  if (settings.seatedStart !== true)
    void webLeadSeated().then((seated) => {
      if (seated && planSettings().seatedStart !== true) seedPlanSettings({ seatedStart: true });
    });
  setBilateral(outcome.bilateral);
  // The morning number is today's check-in too: the same question, the same
  // scale, so the progress chart opens on it.
  if (outcome.morning != null) logPain(todayDayNumber(), outcome.morning.score, outcome.morning.zones);
  if (outcome.footCheck.heel != null) saveSelfCheck(outcome.footCheck.heel);
  setFootCheckMeasured(outcome.footCheck.measured);
  if (outcome.name !== '') setProfileName(outcome.name);

  // The notification ask names reminders and progress, not offers.
  withholdOfferPushes();
  armOffer({ weeks: String(outcome.planWeeks), name: outcome.name });
  armSetup();
  track('onboarding_completed', { skipped: false, plan_weeks: outcome.planWeeks });
  // Meta's backup goal (CompleteTutorial, mapped in AppsFlyer): that the
  // onboarding was finished, nothing about the answers.
  logAppsFlyerEvent('af_tutorial_completion', {});
  // The story for the paywall (her plan's kind), on the phone.
  saveStory(outcome.story);
  markFirstSession('declined');
  // Tomorrow at her wake time, before her first step: a plan reminder.
  void scheduleFirstStep(outcome.wake ?? wakeMinutes());
  clearV3Progress();
  completeOnboarding();
}
