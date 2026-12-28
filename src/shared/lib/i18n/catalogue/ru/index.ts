import type { CatalogueFor } from '../types';

import { CORE_RU } from './core';
import { EXERCISES_RU } from './exercises';
import { HOME_RU } from './home';
import { NOTIFICATIONS_RU } from './notifications';
import { OFFER_RU } from './offer';
import { JOURNEY_RU } from './journey';
import { ONBOARDING_RU } from './onboarding';
import { PAGES_RU } from './pages';
import { PROFILE_RU } from './profile';
import { DAWN_PROGRESS_RU } from './dawn-progress';
import { DAWN_OFFER_RU } from './dawn-offer';
import { PROGRESS_RU } from './progress';
import { QUICK_RU } from './quick';
import { RELIEF_RU } from './relief';
import { PLAYER_RU } from './player';
import { TESTDAY_RU } from './testday';
import { WIDGET_RU } from './widget';
import { UPDATE_RU } from './update';
import { DONE_RU } from './done';
import { STREAKS_RU } from './streaks';
import { RECAP_RU } from './recap';
import { HOME_OFFER_RU } from './home-offer';
import { CANCEL_RU } from './cancel';
import { PASS_RU } from './pass';
import { COMMUNITY_RU } from './community';
import { INSIGHTS_RU } from './insights';
import { TRUST_RU } from './trust';
import { FOOT_CHECK_RU } from './foot-check';
import { STORY_RU } from './story';
import { V3_A_RU } from './v3-a';
import { V3_B_RU } from './v3-b';
import { V3_C_RU } from './v3-c';
import { START_RU } from './start';
import { V3_D_RU } from './v3-d';
import { OFFER3_RU } from './offer3';
import { FIRST72_RU } from './first72';
import { FIRST_RUN_RU } from './first-run';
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
 * Assembled from its domain files, then checked against English as a whole.
 *
 * The `CatalogueFor` annotation is applied *here* rather than on each domain
 * file, because completeness is a property of the merged object — a domain file
 * holds only its own slice and could never satisfy the full key set on its own.
 * A key missing from every file in this directory is a type error on this line.
 */
export const ru: CatalogueFor<'ru'> = {
  ...CORE_RU,
  ...ONBOARDING_RU,
  ...JOURNEY_RU,
  ...HOME_RU,
  ...PROGRESS_RU,
  ...DAWN_OFFER_RU,
  ...DAWN_PROGRESS_RU,
  ...QUICK_RU,
  ...RELIEF_RU,
  ...PROFILE_RU,
  ...OFFER_RU,
  ...NOTIFICATIONS_RU,
  ...EXERCISES_RU,
  ...PAGES_RU,
  ...WIDGET_RU,
  ...PLAYER_RU,
  ...TESTDAY_RU,
  ...UPDATE_RU,
  ...DONE_RU,
  ...STREAKS_RU,
  ...RECAP_RU,
  ...HOME_OFFER_RU,
  ...CANCEL_RU,
  ...PASS_RU,
  ...COMMUNITY_RU,
  ...INSIGHTS_RU,
  ...TRUST_RU,
  ...FOOT_CHECK_RU,
  ...STORY_RU,
  ...V3_A_RU,
  ...V3_B_RU,
  ...V3_C_RU,
  ...START_RU,
  ...V3_D_RU,
  ...OFFER3_RU,
  ...FIRST72_RU,
  ...FIRST_RUN_RU,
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
