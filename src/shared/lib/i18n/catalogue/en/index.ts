import { CORE_EN } from './core';
import { EXERCISES_EN } from './exercises';
import { HOME_EN } from './home';
import { NOTIFICATIONS_EN } from './notifications';
import { OFFER_EN } from './offer';
import { JOURNEY_EN } from './journey';
import { ONBOARDING_EN } from './onboarding';
import { PAGES_EN } from './pages';
import { PROFILE_EN } from './profile';
import { DAWN_PROGRESS_EN } from './dawn-progress';
import { DAWN_OFFER_EN } from './dawn-offer';
import { PROGRESS_EN } from './progress';
import { QUICK_EN } from './quick';
import { RELIEF_EN } from './relief';
import { PLAYER_EN } from './player';
import { TESTDAY_EN } from './testday';
import { WIDGET_EN } from './widget';
import { UPDATE_EN } from './update';
import { DONE_EN } from './done';
import { STREAKS_EN } from './streaks';
import { RECAP_EN } from './recap';
import { HOME_OFFER_EN } from './home-offer';
import { CANCEL_EN } from './cancel';
import { PASS_EN } from './pass';
import { COMMUNITY_EN } from './community';
import { INSIGHTS_EN } from './insights';
import { TRUST_EN } from './trust';
import { FOOT_CHECK_EN } from './foot-check';
import { STORY_EN } from './story';
import { V3_A_EN } from './v3-a';
import { V3_B_EN } from './v3-b';
import { V3_C_EN } from './v3-c';
import { START_EN } from './start';
import { V3_D_EN } from './v3-d';
import { OFFER3_EN } from './offer3';
import { FIRST72_EN } from './first72';
import { FIRST_RUN_EN } from './first-run';
import { sell } from './sell';
import { paymentCare } from './paymentCare';
import { trialRecap } from './trialRecap';
import { renewalAlert } from './renewalAlert';
import { programme } from './programme';
import { personalOffer } from './personalOffer';
import { freeStart } from './freeStart';
import { trialPath } from './trialPath';
import { yourPlanCare } from './yourPlanCare';
import { planAnswers } from './planAnswers';
import { sampleCare } from './sampleCare';
import { openingCare } from './openingCare';
import { everydayCare } from './everydayCare';
import { planHabit } from './planHabit';
import { morningCare } from './morningCare';
import { careWeek } from './careWeek';
import { gentleCare } from './gentleCare';
import { restCare } from './restCare';
import { firstLight } from './firstLight';
import { exampleLight } from './exampleLight';
import { tomorrowCare } from './tomorrowCare';

/**
 * English, assembled from its domain files.
 *
 * Split by domain rather than kept as one object because the alternative is a
 * ~450-entry file that every change touches — and because the three languages
 * are edited in parallel, where one file per language is a guaranteed conflict.
 *
 * The spread preserves literal types, which is the property the whole design
 * rests on: `translate.ts` infers each key's placeholders from its template,
 * and an annotation anywhere in this chain would widen them to `string` and
 * silently take the parameter checking with it.
 */
export const en = {
  ...CORE_EN,
  ...ONBOARDING_EN,
  ...JOURNEY_EN,
  ...HOME_EN,
  ...PROGRESS_EN,
  ...DAWN_OFFER_EN,
  ...DAWN_PROGRESS_EN,
  ...QUICK_EN,
  ...RELIEF_EN,
  ...PROFILE_EN,
  ...OFFER_EN,
  ...NOTIFICATIONS_EN,
  ...EXERCISES_EN,
  ...PAGES_EN,
  ...WIDGET_EN,
  ...PLAYER_EN,
  ...TESTDAY_EN,
  ...UPDATE_EN,
  ...DONE_EN,
  ...STREAKS_EN,
  ...RECAP_EN,
  ...HOME_OFFER_EN,
  ...CANCEL_EN,
  ...PASS_EN,
  ...COMMUNITY_EN,
  ...INSIGHTS_EN,
  ...TRUST_EN,
  ...FOOT_CHECK_EN,
  ...STORY_EN,
  ...V3_A_EN,
  ...V3_B_EN,
  ...V3_C_EN,
  ...START_EN,
  ...V3_D_EN,
  ...OFFER3_EN,
  ...FIRST72_EN,
  ...FIRST_RUN_EN,
  ...sell,
  ...paymentCare,
  ...trialRecap,
  ...renewalAlert,
  ...programme,
  ...personalOffer,
  ...freeStart,
  ...trialPath,
  ...yourPlanCare,
  ...planAnswers,
  ...sampleCare,
  ...openingCare,
  ...everydayCare,
  ...planHabit,
  ...morningCare,
  ...careWeek,
  ...gentleCare,
  ...restCare,
  ...firstLight,
  ...exampleLight,
  ...tomorrowCare,
};
