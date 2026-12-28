import type { CatalogueFor } from '../types';

import { CORE_ES } from './core';
import { EXERCISES_ES } from './exercises';
import { HOME_ES } from './home';
import { NOTIFICATIONS_ES } from './notifications';
import { OFFER_ES } from './offer';
import { JOURNEY_ES } from './journey';
import { ONBOARDING_ES } from './onboarding';
import { PAGES_ES } from './pages';
import { PROFILE_ES } from './profile';
import { DAWN_PROGRESS_ES } from './dawn-progress';
import { DAWN_OFFER_ES } from './dawn-offer';
import { PROGRESS_ES } from './progress';
import { QUICK_ES } from './quick';
import { RELIEF_ES } from './relief';
import { PLAYER_ES } from './player';
import { TESTDAY_ES } from './testday';
import { WIDGET_ES } from './widget';
import { UPDATE_ES } from './update';
import { DONE_ES } from './done';
import { STREAKS_ES } from './streaks';
import { RECAP_ES } from './recap';
import { HOME_OFFER_ES } from './home-offer';
import { CANCEL_ES } from './cancel';
import { PASS_ES } from './pass';
import { COMMUNITY_ES } from './community';
import { INSIGHTS_ES } from './insights';
import { TRUST_ES } from './trust';
import { FOOT_CHECK_ES } from './foot-check';
import { STORY_ES } from './story';
import { V3_A_ES } from './v3-a';
import { V3_B_ES } from './v3-b';
import { V3_C_ES } from './v3-c';
import { START_EN } from '../en/start';
import { V3_D_ES } from './v3-d';
import { OFFER3_ES } from './offer3';
import { FIRST72_ES } from './first72';
import { FIRST_RUN_ES } from './first-run';
import { sell } from '../en/sell';
import { paymentCare } from './paymentCare';
import { trialRecap } from './trialRecap';
import { renewalAlert } from './renewalAlert';
import { programme } from '../en/programme';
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
 * Assembled from its domain files, then checked against English as a whole.
 *
 * The `CatalogueFor` annotation is applied *here* rather than on each domain
 * file, because completeness is a property of the merged object — a domain file
 * holds only its own slice and could never satisfy the full key set on its own.
 * A key missing from every file in this directory is a type error on this line.
 */
export const es: CatalogueFor<'es'> = {
  ...CORE_ES,
  ...ONBOARDING_ES,
  ...JOURNEY_ES,
  ...HOME_ES,
  ...PROGRESS_ES,
  ...DAWN_OFFER_ES,
  ...DAWN_PROGRESS_ES,
  ...QUICK_ES,
  ...RELIEF_ES,
  ...PROFILE_ES,
  ...OFFER_ES,
  ...NOTIFICATIONS_ES,
  ...EXERCISES_ES,
  ...PAGES_ES,
  ...WIDGET_ES,
  ...PLAYER_ES,
  ...TESTDAY_ES,
  ...UPDATE_ES,
  ...DONE_ES,
  ...STREAKS_ES,
  ...RECAP_ES,
  ...HOME_OFFER_ES,
  ...CANCEL_ES,
  ...PASS_ES,
  ...COMMUNITY_ES,
  ...INSIGHTS_ES,
  ...TRUST_ES,
  ...FOOT_CHECK_ES,
  ...STORY_ES,
  ...V3_A_ES,
  ...V3_B_ES,
  ...V3_C_ES,
  ...START_EN,
  ...V3_D_ES,
  ...OFFER3_ES,
  ...FIRST72_ES,
  ...FIRST_RUN_ES,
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
