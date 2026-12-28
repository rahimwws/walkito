import type { CatalogueFor } from '../types';

import { CORE_PT } from './core';
import { EXERCISES_PT } from './exercises';
import { HOME_PT } from './home';
import { NOTIFICATIONS_PT } from './notifications';
import { OFFER_PT } from './offer';
import { JOURNEY_PT } from './journey';
import { ONBOARDING_PT } from './onboarding';
import { PAGES_PT } from './pages';
import { PROFILE_PT } from './profile';
import { DAWN_PROGRESS_PT } from './dawn-progress';
import { DAWN_OFFER_PT } from './dawn-offer';
import { PROGRESS_PT } from './progress';
import { QUICK_PT } from './quick';
import { RELIEF_PT } from './relief';
import { PLAYER_PT } from './player';
import { TESTDAY_PT } from './testday';
import { WIDGET_PT } from './widget';
import { UPDATE_PT } from './update';
import { DONE_PT } from './done';
import { STREAKS_PT } from './streaks';
import { RECAP_PT } from './recap';
import { HOME_OFFER_PT } from './home-offer';
import { CANCEL_PT } from './cancel';
import { PASS_PT } from './pass';
import { COMMUNITY_PT } from './community';
import { INSIGHTS_PT } from './insights';
import { TRUST_PT } from './trust';
import { FOOT_CHECK_PT } from './foot-check';
import { STORY_PT } from './story';
import { V3_A_PT } from './v3-a';
import { V3_B_PT } from './v3-b';
import { V3_C_PT } from './v3-c';
import { START_EN } from '../en/start';
import { V3_D_PT } from './v3-d';
import { OFFER3_PT } from './offer3';
import { FIRST72_PT } from './first72';
import { FIRST_RUN_PT } from './first-run';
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
export const pt: CatalogueFor<'pt'> = {
  ...CORE_PT,
  ...ONBOARDING_PT,
  ...JOURNEY_PT,
  ...HOME_PT,
  ...PROGRESS_PT,
  ...DAWN_OFFER_PT,
  ...DAWN_PROGRESS_PT,
  ...QUICK_PT,
  ...RELIEF_PT,
  ...PROFILE_PT,
  ...OFFER_PT,
  ...NOTIFICATIONS_PT,
  ...EXERCISES_PT,
  ...PAGES_PT,
  ...WIDGET_PT,
  ...PLAYER_PT,
  ...TESTDAY_PT,
  ...UPDATE_PT,
  ...DONE_PT,
  ...STREAKS_PT,
  ...RECAP_PT,
  ...HOME_OFFER_PT,
  ...CANCEL_PT,
  ...PASS_PT,
  ...COMMUNITY_PT,
  ...INSIGHTS_PT,
  ...TRUST_PT,
  ...FOOT_CHECK_PT,
  ...STORY_PT,
  ...V3_A_PT,
  ...V3_B_PT,
  ...V3_C_PT,
  ...START_EN,
  ...V3_D_PT,
  ...OFFER3_PT,
  ...FIRST72_PT,
  ...FIRST_RUN_PT,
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
