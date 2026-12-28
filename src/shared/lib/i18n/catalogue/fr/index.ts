import type { CatalogueFor } from '../types';

import { CORE_FR } from './core';
import { EXERCISES_FR } from './exercises';
import { HOME_FR } from './home';
import { NOTIFICATIONS_FR } from './notifications';
import { OFFER_FR } from './offer';
import { JOURNEY_FR } from './journey';
import { ONBOARDING_FR } from './onboarding';
import { PAGES_FR } from './pages';
import { PROFILE_FR } from './profile';
import { DAWN_PROGRESS_FR } from './dawn-progress';
import { DAWN_OFFER_FR } from './dawn-offer';
import { PROGRESS_FR } from './progress';
import { QUICK_FR } from './quick';
import { RELIEF_FR } from './relief';
import { PLAYER_FR } from './player';
import { TESTDAY_FR } from './testday';
import { WIDGET_FR } from './widget';
import { UPDATE_FR } from './update';
import { DONE_FR } from './done';
import { STREAKS_FR } from './streaks';
import { RECAP_FR } from './recap';
import { HOME_OFFER_FR } from './home-offer';
import { CANCEL_FR } from './cancel';
import { PASS_FR } from './pass';
import { COMMUNITY_FR } from './community';
import { INSIGHTS_FR } from './insights';
import { TRUST_FR } from './trust';
import { FOOT_CHECK_FR } from './foot-check';
import { STORY_FR } from './story';
import { V3_A_FR } from './v3-a';
import { V3_B_FR } from './v3-b';
import { V3_C_FR } from './v3-c';
import { START_EN } from '../en/start';
import { V3_D_FR } from './v3-d';
import { OFFER3_FR } from './offer3';
import { FIRST72_FR } from './first72';
import { FIRST_RUN_FR } from './first-run';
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
export const fr: CatalogueFor<'fr'> = {
  ...CORE_FR,
  ...ONBOARDING_FR,
  ...JOURNEY_FR,
  ...HOME_FR,
  ...PROGRESS_FR,
  ...DAWN_OFFER_FR,
  ...DAWN_PROGRESS_FR,
  ...QUICK_FR,
  ...RELIEF_FR,
  ...PROFILE_FR,
  ...OFFER_FR,
  ...NOTIFICATIONS_FR,
  ...EXERCISES_FR,
  ...PAGES_FR,
  ...WIDGET_FR,
  ...PLAYER_FR,
  ...TESTDAY_FR,
  ...UPDATE_FR,
  ...DONE_FR,
  ...STREAKS_FR,
  ...RECAP_FR,
  ...HOME_OFFER_FR,
  ...CANCEL_FR,
  ...PASS_FR,
  ...COMMUNITY_FR,
  ...INSIGHTS_FR,
  ...TRUST_FR,
  ...FOOT_CHECK_FR,
  ...STORY_FR,
  ...V3_A_FR,
  ...V3_B_FR,
  ...V3_C_FR,
  ...START_EN,
  ...V3_D_FR,
  ...OFFER3_FR,
  ...FIRST72_FR,
  ...FIRST_RUN_FR,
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
