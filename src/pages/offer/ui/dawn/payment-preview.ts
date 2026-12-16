import type { PaywallPeriod, Plan } from '@/entities/purchase';
import type { RenewalAlert } from '@/features/renewal-alert';
import type { Language, Translate } from '@/shared/lib/i18n';

import { freeDaysOf, offerOn, type ChargeStop } from '../../model/plans';
import { railStopsV3, type RailIconV3, type RailStopV3 } from '../../model/rail-v3';

export type PaymentStep = { icon: RailIconV3; when: string; text: string };

export function paymentTimeline(
  rail: readonly RailStopV3[],
  reminder: Pick<RenewalAlert, 'enabled' | 'allowed'>,
  language: Language,
  t: Translate,
) {
  const start = rail[0]?.at;
  const charge = rail.at(-1)?.at;
  const alert = rail.find((step) => step.icon === 'reminder');
  const date = (at: number) => new Intl.DateTimeFormat(language, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: new Date(at).getFullYear() === new Date(start).getFullYear() ? undefined : 'numeric',
  }).format(new Date(at));
  const reminderDay = alert && charge != null && alert.at > start && alert.at < charge ? date(alert.at) : null;
  const steps: PaymentStep[] = [];
  for (const { icon, at, text } of rail) {
    if (icon === 'reminder') {
      if (reminderDay && reminder.enabled && reminder.allowed) {
        steps.push({ icon, when: reminderDay, text: t('paymentCare.reminderPlan') });
      }
      continue;
    }
    const when = at === start ? t('paymentCare.today', { date: date(at) }) : date(at);
    steps.push({ icon, when, text });
  }
  return { steps, reminderDay };
}

export function paymentPreview(
  kind: PaywallPeriod,
  plan: Plan,
  stops: readonly ChargeStop[] | null,
  reminder: RenewalAlert,
  language: Language,
  t: Translate,
) {
  const offer = offerOn(kind, plan);
  const trial = offer?.kind === 'free-trial';
  const amount = offer?.kind === 'pay-up-front' ? offer.priceString : plan.priceString;
  const days = freeDaysOf(kind, plan);
  const title = trial
    ? days != null ? t('offer3.title.trial', { count: days }) : t('offer3.rail.title')
    : t('offer3.rail.titleIntro');
  const label = trial
    ? t(days === 7 ? 'offer.plans.ctaTrialWeek' : 'offer.plans.ctaTrial')
    : kind === 'lifetime'
      ? t('offer3.cta.once')
      : t('paymentCare.subscribe', { price: amount });
  const rail = railStopsV3(kind, plan, stops, stops?.[0]?.at ?? Date.now(), t);
  return { title, label, trial, amount, ...paymentTimeline(rail, reminder, language, t) };
}
