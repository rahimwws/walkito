import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { updateDiscount } from '@/entities/offer';
import { OFFERINGS, PRODUCTS, purchases, type PaywallPeriod, type Plan } from '@/entities/purchase';
import { track } from '@/shared/lib/analytics';
import { logAppsFlyerEvent } from '@/shared/lib/appsflyer';

import { checkoutPlans } from './checkout';
import { firstYearOffer } from './gift';
import { appleLineup } from './lineup';

export const periods = ['annual', 'monthly', 'lifetime'] as const;

async function readStore() {
  const [standard, trial, offer] = await Promise.all([
    purchases.offering(OFFERINGS.standard).catch(() => null),
    purchases.offering(OFFERINGS.trial).catch(() => null),
    purchases.offering(OFFERINGS.offer).catch(() => null),
  ]);
  const plans = checkoutPlans({ standard, trial, offer }, appleLineup(false), Platform.OS === 'ios' ? PRODUCTS : undefined);
  const gift = firstYearOffer(offer, { seen: false, comeback: false, wall: false });
  return { plans, gift };
}

export function useProgrammeStore(active: boolean) {
  const [stock, setStock] = useState<Awaited<ReturnType<typeof readStore>>>();
  const [loading, setLoading] = useState(false);
  const [selected, select] = useState<PaywallPeriod>('annual');
  const request = useRef(0);
  const reload = useCallback(async () => {
    if (!purchases.configured) return;
    const id = ++request.current;
    setLoading(true);
    const next = await readStore().catch(() => undefined);
    if (id !== request.current) return;
    updateDiscount({ price: next?.gift?.intro, full: next?.gift?.price });
    setStock(next);
    setLoading(false);
  }, []);
  useEffect(() => {
    if (!active) return;
    void reload();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') void reload();
    });
    return () => {
      request.current++;
      sub.remove();
    };
  }, [active, reload]);
  const kind = stock?.plans[selected] ? selected : periods.find(p => stock?.plans[p]) ?? 'annual';
  return { stock, loading, kind, select, reload };
}

export function logView(again: boolean, finished: boolean) {
  track('paywall_viewed', {
    offering: OFFERINGS.trial, default_plan: 'annual', variant: 'yearly', boosted: false, after_session: finished,
    wall: again, placement: again ? 'locked' : 'onboarding',
  });
}

export function logPlan(plan: Plan, kind: PaywallPeriod, again: boolean) {
  track('paywall_plans_shown', {
    offering: OFFERINGS.trial, trial: plan.intro?.kind === 'free-trial', default_plan: kind, variant: 'yearly',
    currency: plan.product.currencyCode, placement: again ? 'locked' : 'onboarding',
    plans_shown: [{
      plan: kind, product_id: plan.product.id, price: plan.product.price, price_string: plan.priceString,
      currency: plan.product.currencyCode, intro: plan.intro?.kind === 'free-trial' ? 'free_trial'
        : plan.intro?.kind === 'pay-up-front' ? 'pay_up_front' : plan.intro ? 'pay_as_you_go' : 'none',
    }],
  });
  track('paywall_plan_selected', { plan: kind, default: true, variant: 'yearly' });
  logAppsFlyerEvent('af_content_view', { af_content_type: 'subscription', af_content_id: plan.product.id });
}
