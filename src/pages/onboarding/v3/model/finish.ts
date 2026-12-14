import { saveSelfCheck, setFootCheckMeasured } from '@/entities/foot-check';
import { setBilateral } from '@/entities/health';
import { setWakeMinutes, withholdOfferPushes } from '@/entities/notifications';
import { armOffer } from '@/entities/offer';
import { saveIntake, saveStory, setProfileName } from '@/entities/profile';
import { fitProgram, logPain, planSettings, seedPlanSettings, sessions, startProgram, todayDayNumber } from '@/entities/program';
import { armSetup, completeOnboarding, markFirstSession } from '@/entities/session';
import { startFree } from '@/entities/purchase';
import { track } from '@/shared/lib/analytics';
import { logAppsFlyerEvent } from '@/shared/lib/appsflyer';

import { webLeadSeated } from '../../model/web-lead';

import { outcomeOf } from './outcome';
import { clearV3Progress } from './progress';
import type { V3Answers } from './steps';

/**
 * The plan the first minutes run on: started the moment the free session is
 * about to begin, from the safety answer alone, so the session is filed as
 * Day 1 of a real plan by the same code that files it anywhere else. Called
 * once, on the way out of the safety question; the questions after the
 * session refit it (`finishOnboardingV3`) on the same start date.
 */
export function beginFirstRun(answers: V3Answers): void {
  const outcome = outcomeOf(answers);
  saveIntake(outcome.intake);
  startProgram(outcome.plan);
  seedPlanSettings(outcome.settings);
  setBilateral(outcome.bilateral);
}

/**
 * The end of the v3 onboarding: her answers kept, the plan she was shown
 * refitted to them, the offer armed, and the root's guard flipped, which
 * takes the onboarding away and opens Home. There is no paywall in between:
 * the app opens on the free first run (`startFree`), and the only sale is the
 * one card Home may show after the first session.
 *
 * It writes what the classic flow's `commit()` and `finish()` write, through
 * the same entity functions, from `outcomeOf` (the part that is tested).
 * Where it differs, it is on purpose:
 *
 * - **The plan was started earlier** (`beginFirstRun`), so it is refitted on
 *   its own start date: the free first session already filed under day 1
 *   stays day 1.
 * - **Nothing is scheduled here.** The reminder for tomorrow morning is asked
 *   for on the first session's closing screen, in context, and set only when
 *   the system says yes.
 * - **No Lock Screen resume activity**: v3 lays none.
 *
 * Call it once; the engine guards against a second tap.
 */
export function finishOnboardingV3(answers: V3Answers): void {
  const outcome = outcomeOf(answers);

  // What she told us, and the plan built from it.
  saveIntake(outcome.intake);
  if (answers.programStarted === 'yes') fitProgram(outcome.plan);
  else startProgram(outcome.plan);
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
  markFirstSession(sessions().length > 0 ? 'done' : 'declined');
  clearV3Progress();
  startFree();
  completeOnboarding();
}
