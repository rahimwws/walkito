import type { CatalogueFor } from '../types';

import { CORE_DE } from './core';
import { EXERCISES_DE } from './exercises';
import { HOME_DE } from './home';
import { NOTIFICATIONS_DE } from './notifications';
import { OFFER_DE } from './offer';
import { JOURNEY_DE } from './journey';
import { ONBOARDING_DE } from './onboarding';
import { PAGES_DE } from './pages';
import { PROFILE_DE } from './profile';
import { DAWN_PROGRESS_DE } from './dawn-progress';
import { DAWN_OFFER_DE } from './dawn-offer';
import { PROGRESS_DE } from './progress';
import { QUICK_DE } from './quick';
import { RELIEF_DE } from './relief';
import { PLAYER_DE } from './player';
import { TESTDAY_DE } from './testday';
import { WIDGET_DE } from './widget';
import { UPDATE_DE } from './update';
import { DONE_DE } from './done';
import { STREAKS_DE } from './streaks';
import { RECAP_DE } from './recap';
import { HOME_OFFER_DE } from './home-offer';
import { CANCEL_DE } from './cancel';
import { PASS_DE } from './pass';
import { COMMUNITY_DE } from './community';
import { INSIGHTS_DE } from './insights';
import { TRUST_DE } from './trust';
import { FOOT_CHECK_DE } from './foot-check';
import { STORY_DE } from './story';
import { V3_A_DE } from './v3-a';
import { V3_B_DE } from './v3-b';
import { V3_C_DE } from './v3-c';
import { START_EN } from '../en/start';
import { V3_D_DE } from './v3-d';
import { OFFER3_DE } from './offer3';
import { FIRST72_DE } from './first72';
import { FIRST_RUN_DE } from './first-run';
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
export const de: CatalogueFor<'de'> = {
  ...CORE_DE,
  ...ONBOARDING_DE,
  ...JOURNEY_DE,
  ...HOME_DE,
  ...PROGRESS_DE,
  ...DAWN_OFFER_DE,
  ...DAWN_PROGRESS_DE,
  ...QUICK_DE,
  ...RELIEF_DE,
  ...PROFILE_DE,
  ...OFFER_DE,
  ...NOTIFICATIONS_DE,
  ...EXERCISES_DE,
  ...PAGES_DE,
  ...WIDGET_DE,
  ...PLAYER_DE,
  ...TESTDAY_DE,
  ...UPDATE_DE,
  ...DONE_DE,
  ...STREAKS_DE,
  ...RECAP_DE,
  ...HOME_OFFER_DE,
  ...CANCEL_DE,
  ...PASS_DE,
  ...COMMUNITY_DE,
  ...INSIGHTS_DE,
  ...TRUST_DE,
  ...FOOT_CHECK_DE,
  ...STORY_DE,
  ...V3_A_DE,
  ...V3_B_DE,
  ...V3_C_DE,
  ...START_EN,
  ...V3_D_DE,
  ...OFFER3_DE,
  ...FIRST72_DE,
  ...FIRST_RUN_DE,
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
