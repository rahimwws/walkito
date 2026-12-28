import type { CatalogueFor } from '../types';

import { CORE_IT } from './core';
import { EXERCISES_IT } from './exercises';
import { HOME_IT } from './home';
import { NOTIFICATIONS_IT } from './notifications';
import { OFFER_IT } from './offer';
import { JOURNEY_IT } from './journey';
import { ONBOARDING_IT } from './onboarding';
import { PAGES_IT } from './pages';
import { PROFILE_IT } from './profile';
import { DAWN_PROGRESS_IT } from './dawn-progress';
import { DAWN_OFFER_IT } from './dawn-offer';
import { PROGRESS_IT } from './progress';
import { QUICK_IT } from './quick';
import { RELIEF_IT } from './relief';
import { PLAYER_IT } from './player';
import { TESTDAY_IT } from './testday';
import { WIDGET_IT } from './widget';
import { UPDATE_IT } from './update';
import { DONE_IT } from './done';
import { STREAKS_IT } from './streaks';
import { RECAP_IT } from './recap';
import { HOME_OFFER_IT } from './home-offer';
import { CANCEL_IT } from './cancel';
import { PASS_IT } from './pass';
import { COMMUNITY_IT } from './community';
import { INSIGHTS_IT } from './insights';
import { TRUST_IT } from './trust';
import { FOOT_CHECK_IT } from './foot-check';
import { STORY_IT } from './story';
import { V3_A_IT } from './v3-a';
import { V3_B_IT } from './v3-b';
import { V3_C_IT } from './v3-c';
import { START_EN } from '../en/start';
import { V3_D_IT } from './v3-d';
import { OFFER3_IT } from './offer3';
import { FIRST72_IT } from './first72';
import { FIRST_RUN_IT } from './first-run';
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
export const it: CatalogueFor<'it'> = {
  ...CORE_IT,
  ...ONBOARDING_IT,
  ...JOURNEY_IT,
  ...HOME_IT,
  ...PROGRESS_IT,
  ...DAWN_OFFER_IT,
  ...DAWN_PROGRESS_IT,
  ...QUICK_IT,
  ...RELIEF_IT,
  ...PROFILE_IT,
  ...OFFER_IT,
  ...NOTIFICATIONS_IT,
  ...EXERCISES_IT,
  ...PAGES_IT,
  ...WIDGET_IT,
  ...PLAYER_IT,
  ...TESTDAY_IT,
  ...UPDATE_IT,
  ...DONE_IT,
  ...STREAKS_IT,
  ...RECAP_IT,
  ...HOME_OFFER_IT,
  ...CANCEL_IT,
  ...PASS_IT,
  ...COMMUNITY_IT,
  ...INSIGHTS_IT,
  ...TRUST_IT,
  ...FOOT_CHECK_IT,
  ...STORY_IT,
  ...V3_A_IT,
  ...V3_B_IT,
  ...V3_C_IT,
  ...START_EN,
  ...V3_D_IT,
  ...OFFER3_IT,
  ...FIRST72_IT,
  ...FIRST_RUN_IT,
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
