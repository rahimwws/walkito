import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, Platform, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeOut, ReduceMotion } from 'react-native-reanimated';

import {
  cancelWinback,
  notificationsAllowed,
  planReminderMinutes,
  scheduleNextDayPush,
  scheduleWinback,
  trialReminderAt,
  wakeLabel,
  wakeMinutes,
} from '@/entities/notifications';
import { useBoost } from '@/entities/offer';
import { firstName, storyOf, useProfileName } from '@/entities/profile';
import { planSettings, usualStartMinute } from '@/entities/program';
import {
  OFFERINGS,
  PACKAGES,
  PRODUCTS,
  firstCharge,
  firstChargeSavingPercent,
  markFreeStart,
  onSimulator,
  paywallSkipped,
  purchases,
  skipPaywall,
  useTrialOnFirstPaywall,
  type PaywallPeriod,
  markWelcomeOwed,
  plansAskedFrom,
} from '@/entities/purchase';
import { firstSession, firstSessionAgain, firstSessionOfferedAgain, useFirstSessionAgain } from '@/entities/session';
import { dayOneDone } from '@/features/first-session';
import { useGentleDay } from '@/features/gentle-day';
import { useResultReview } from '@/features/onboarding-offer';
import { freeTrialOf, remindBeforeTrialEnds, renewalOf, TRIAL_REMINDER_DAYS } from '@/features/home-offer';
import { useRenewalAlert } from '@/features/renewal-alert';
import { register, track, type PaywallPlacement, type PlanShown } from '@/shared/lib/analytics';
import { logAppsFlyerEvent } from '@/shared/lib/appsflyer';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { usePaywall } from '@/shared/lib/paywall';
import { useOnboardingArm } from '@/shared/lib/onboarding-arm';
import { useHoldDark } from '@/shared/lib/theme';
import { recordAppEvent } from '@/shared/lib/supabase';

import { checkoutPlans } from '../model/checkout';
import { firstYearOffer, type FirstYearOffer } from '../model/gift';
import { giftSeen, markGiftSeen } from '../model/gift-store';
import { headV3 } from '../model/head-v3';
import { appleLineup, firstChoice, lineupFor, plansOf, shownKinds, type Shelves } from '../model/lineup';
import { nextDay } from '../model/next-day';
import { chargeTimeline, freeDaysOf, hasIntroMonth, sheetLine } from '../model/plans';
import { storeStateOf } from '../model/store-state';
import { paywallVariant } from '../model/variant';
import { CancelQuestion, takeCancelQuestion, type CancelReason } from './cancel-question';
import { FirstYearDawn } from './dawn/first-year-dawn';
import { Checkout } from './first-light/checkout';
import { FirstSession } from './first-session';
import { PersonalPlan } from './dawn/personal-plan';
import { PlansStepDawn } from './dawn/plans-step-dawn';
import type { PlansStepRow } from './plans-step';

/** A view leaving: a quick fade, so the next one is the one you read. */
const STEP_OUT = FadeOut.duration(300).easing(Easing.out(Easing.quad)).reduceMotion(ReduceMotion.System);

/**
 * The `offer` route: the hard paywall, and the offers after its "Not now".
 *
 * A full screen, a guarded state of the root stack, so there is nothing behind
 * it to reach, and no way into the app without buying. Somebody who has not
 * skipped the plans sees them (`Paywall`). "Not now" (`skipPaywall`) leads to
 * Home's free first run, and the root guards take this route away.
 */
export function OfferPage() {
  // Before the plans, once: the first session (`FirstSession`), two free
  // minutes of the plan and "How did that feel?". Done or passed on, the
  // plans follow; it is offered at every launch until one or the other, and
  // never to somebody arriving for the comeback price, or who has already
  // been past the plans.
  const comeback = useBoost();
  const profileName = firstName(useProfileName());
  // And once more for somebody who passed on it and then tapped a Day 1
  // reminder: that tap opens the two minutes, not the plans, whether it
  // launched the app (read before this mounts) or found it running.
  //
  // Never in the v3 arm: v3 has no move inside the onboarding and opens on
  // the plans.
  const v3 = useOnboardingArm() === 'v3';
  const gentle = useGentleDay();
  const [tasting, setTasting] = useState(() => !v3 && !paywallSkipped() && (firstSession() == null || firstSessionAgain()));
  const again = useFirstSessionAgain();
  useEffect(() => {
    if (again && !v3 && !paywallSkipped()) setTasting(true);
  }, [again, v3]);
  return (
    <View style={styles.full}>
      {tasting && !comeback && !gentle ? (
        <Animated.View key="first" exiting={STEP_OUT} style={StyleSheet.absoluteFill}>
          <HoldDark />
          <FirstSession
            name={profileName}
            onDone={() => {
              firstSessionOfferedAgain();
              setTasting(false);
            }}
          />
        </Animated.View>
      ) : (
        <Animated.View key="plans" exiting={STEP_OUT} style={StyleSheet.absoluteFill}>
          <Paywall onboarding={v3 && !comeback} />
        </Animated.View>
      )}
    </View>
  );
}

/** The first session keeps the 1.0.x look, dark; the plans after it follow the system. */
function HoldDark() {
  useHoldDark();
  return null;
}

/**
 * The plans over Home, for somebody who said "Not now" and is looking around
 * (`OfferWall`, raised by a locked tap): the same plans at the same prices as
 * the paywall, opening on them. "Not now" and the close (`onClose`) put them
 * down again; there is no other way past. Whatever was offered before is what
 * is offered here.
 */
export function PaywallWall({ onClose, afterDayOne = false }: { onClose: () => void; afterDayOne?: boolean }) {
  return <Paywall wall onClose={onClose} afterDayOne={afterDayOne} />;
}


function Paywall({ wall = false, onClose, afterDayOne = false, onboarding = false }: {
  wall?: boolean; onClose?: () => void; afterDayOne?: boolean; onboarding?: boolean;
}) {
  const router = useRouter();
  const t = useT();
  const reminder = useRenewalAlert();
  const [firstLight] = useState(onboarding);
  const review = useResultReview(firstLight);
  const [reviewing, setReviewing] = useState(false);
  const [details, setDetails] = useState(firstLight);
  const [alternative, setAlternative] = useState<FirstYearOffer | null>(null);
  const pendingPurchase = useRef(false);
  const [, refreshDate] = useState(0);
  const now = Date.now();
  const midnight = new Date(now).setHours(24, 0, 0, 100);
  useEffect(() => {
    if (!details) return;
    const refresh = () => refreshDate((version) => version + 1);
    const timer = setTimeout(refresh, Math.max(0, midnight - Date.now()));
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      app.remove();
    };
  }, [details, midnight]);
  const language = useLanguage();
  const { name } = useLocalSearchParams<{ name?: string }>();

  /**
   * Which offering to sell, by name.
   *
   * Apple has no notion of "the same product, cheaper": a discount is a
   * different product, so the comeback annual is its own product and the
   * `offer` offering sells it, to somebody who came back, or arrived from the
   * win-back notification or the offer email. Never because of a code: an
   * invite code used to unlock this price, and App Review rejected 1.0.3 (35)
   * for it (Guideline 3.1.1). A code is only ever Apple's own offer code,
   * redeemed in Apple's sheet ("Have a code?").
   */
  const boosted = useBoost() && !wall;
  const trialAudience = useTrialOnFirstPaywall();
  /** The lineup, settled as the view opens: the plans never change order
   * under somebody's eyes. */
  const [lineup] = useState(() => Platform.OS === 'ios'
    ? appleLineup(boosted)
    : lineupFor(paywallVariant(), { comeback: boosted, trialAudience }));
  const offeringId = OFFERINGS[lineup.offering];
  const plansFor = (stock: Shelves) => firstLight
    ? checkoutPlans(stock, lineup, Platform.OS === 'ios' ? PRODUCTS : undefined)
    : plansOf(stock, lineup);
  /** Where this view opened, for analytics: settled as it opens. */
  const [placement] = useState<PaywallPlacement>(() =>
    !wall ? 'onboarding' : plansAskedFrom() === 'week' ? 'week' : afterDayOne ? 'after_day1' : 'locked',
  );

  /** Which plan is selected: the lineup's, until she picks another. */
  const [tier, setTier] = useState<PaywallPeriod>(lineup.chosen);
  /** True from the tap until the store answers. Locks the button rather than
   * letting a second tap open a second transaction. */
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  /** The one line the store gets to say, for buying and restoring alike, over
   * the button where the tap that caused it happened. */
  const [notice, setNotice] = useState<string | null>(null);
  /** "What stopped you?" is up, for the plan whose sheet was closed. */
  const [asking, setAsking] = useState<PaywallPeriod | null>(null);
  /** A plan already on the page, brought back into view after "It costs too
   * much" (see `answered` below). */
  const [reveal, setReveal] = useState<{ kind: PaywallPeriod; at: number } | null>(null);

  /**
   * The first session was done before this view (`FirstSession`, or Home's
   * "Day 1" card for the wall): the head says so ("Day 1 done") rather than
   * "your plan is ready". Read once, as the view opens.
   */
  const [afterSession] = useState(() => !boosted && (firstSession() === 'done' || (wall && dayOneDone())));
  const profileName = firstName(useProfileName());

  /**
   * Over the plans: what they are for, in her own answers. Her goal, in the
   * words she picked it in, with where it hurts, this morning's first steps
   * and how long under it. Our paywall only: none of it goes to Superwall or
   * to analytics.
   */
  const [head] = useState(() => {
    // The head is written from answers v3 asks: her name, her goals, and the next day's time.
    const next = placement === 'after_day1' ? nextDay() : null;
    const minutes = next == null ? null : planReminderMinutes(planSettings().reminderMinutes, usualStartMinute(), wakeMinutes(next.at));
    const goals = storyOf()?.goals ?? [];
    const words = headV3(
      { placement, boosted, name: profileName, goals, next, timeLabel: minutes == null ? null : wakeLabel(minutes, language) },
      t,
    );
    // Without goals (the classic onboarding does not ask them) there is no purpose to name.
    const sub = words.placement === 'onboarding' && goals.length === 0 ? null : words.sub;
    return { eyebrow: words.eyebrow, title: words.title ?? '', chips: [], placement: words.placement, sub };
  });

  /**
   * Superwall's paywall for this moment, over this one. Every campaign holds
   * this screen as a 100% holdout (see AGENTS.md), so nothing covers it; a
   * dashboard paywall given traffic again would stand in. A beat after mount,
   * once per view, and never over Home.
   */
  const paywall = usePaywall();
  useEffect(() => {
    if (__DEV__ && onSimulator) return;
    if (wall) return;
    const placement = boosted ? 'paywall_comeback' : 'paywall_first';
    const timer = setTimeout(() => paywall.register(placement, { offering: offeringId }), 600);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * The three shelves the lineup draws from, from the store. The standard one
   * is always read, because a discount has to be measured against a real
   * price rather than a printed one, and a card whose shelf is missing falls
   * back to it (`plansOf`).
   */
  const [shelves, setShelves] = useState<Shelves>({ standard: null, trial: null, offer: null });
  /**
   * Whether the store has answered: "still loading" and "the dashboard has no
   * such package" both look like a null plan, and only the second is a card
   * that must not be tapped. A failed fetch leaves it false, so a dropped
   * connection never greys a plan out.
   */
  const [loaded, setLoaded] = useState(false);
  /** The last attempt to ask the store failed. The cards stay enabled, the
   * page says the store is unreachable, and it asks again on the next
   * foreground and on the button: this screen must never be a dead end. */
  const [unreachable, setUnreachable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const request = useRef(0);
  const frame = useMemo(() => ({ details, tier, shelves, asking, alternative }), [details, tier, shelves, asking, alternative]);
  const active = useRef<typeof frame | null>(null);
  useLayoutEffect(() => {
    active.current = frame;
    return () => {
      active.current = null;
    };
  }, [frame]);

  const fetchShelves = async (manual = false) => {
    const id = ++request.current;
    const wanted = new Set([lineup.annualFrom, lineup.monthlyFrom, lineup.lifetimeFrom]);
    const read = (shelf: keyof Shelves) => (wanted.has(shelf) ? purchases.offering(OFFERINGS[shelf]) : Promise.resolve(null));
    try {
      const offerShelf = Platform.OS === 'ios' && !wall && !boosted && !giftSeen()
        ? purchases.offering(OFFERINGS.offer).catch(() => null)
        : read('offer');
      const [standard, trial, offer] = await Promise.all([purchases.offering(OFFERINGS.standard), read('trial'), offerShelf]);
      if (request.current !== id) return;
      const next = { standard, trial, offer };
      const stocked = plansFor(next);
      const shown = shownKinds(lineup, stocked, true);
      active.current = null;
      setTier((previous) => shown.includes(previous) ? previous : firstChoice(lineup, shown));
      setShelves(next);
      setLoaded(true);
      setUnreachable(false);
    } catch {
      if (request.current !== id) return;
      setUnreachable(true);
      if (manual) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        setNotice(t('offer.storeUnreachable'));
      }
    }
  };

  useEffect(() => {
    if (!purchases.configured) return;
    void fetchShelves();
    return () => {
      request.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  // Ask again when the app comes back while the store has not answered: the
  // usual reason it could not be reached is a connection that has since come
  // back.
  useEffect(() => {
    if (loaded || !purchases.configured) return;
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active' && !submitting.current) setAttempt((n) => n + 1);
    });
    return () => subscription.remove();
  }, [loaded]);

  const plans = plansFor(shelves);
  const kinds = shownKinds(lineup, plans, loaded);
  const week = freeDaysOf(tier, plans[tier]) === 7;
  const step = useRef<1 | 2 | null>(null);
  const unreported = useRef<(1 | 2)[]>([]);
  useEffect(() => {
    const page = details ? 2 : 1;
    if (step.current !== page) {
      step.current = page;
      unreported.current.push(page);
    }
    if (!loaded && purchases.configured && !unreachable) return;
    for (const seen of unreported.current.splice(0)) {
      track('paywall_step_viewed', { step: seen, story: week ? 'trial' : 'plan' });
    }
  }, [details, week, loaded, unreachable]);

  const back = () => {
    if (active.current !== frame || submitting.current || reminder.busy || asking != null) return;
    active.current = null;
    setNotice(null);
    setDetails(false);
  };

  useEffect(() => {
    if (wall || firstLight || !details || alternative) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [wall, firstLight, details, back, alternative]);

  /**
   * The win-back's promise: the comeback annual's first year against the
   * standard annual, both from the store. Until both have been read there is
   * no honest number to send, and no notification goes.
   */
  const winbackPercent = useRef<number | null>(null);

  /**
   * The same view, for the offer emails and the win-back: the store's own
   * prices for the comeback annual and the standard one, in this
   * storefront's currency, once the store has answered.
   */
  const recorded = useRef(false);
  useEffect(() => {
    if (!loaded || recorded.current) return;
    recorded.current = true;
    let live = true;
    void Promise.all([shelves.offer ?? purchases.offering(OFFERINGS.offer), shelves.standard]).then(
      ([cheap, full]) => {
        if (!live) return;
        const low = cheap?.annual ?? null;
        const high = full?.annual ?? null;
        const percent = firstChargeSavingPercent(low, high);
        winbackPercent.current = percent;
        void recordAppEvent('paywall_viewed', {
          offering: offeringId,
          plan: 'annual',
          offer_price: low != null && percent != null ? firstCharge(low).display : null,
          standard_price: high?.product.display ?? null,
          percent,
        });
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  /** Shown, and on the way out left without buying: on mount and unmount, so
   * every way of leaving is counted. A purchase or restore marks the exit as
   * not a dismissal. */
  const converted = useRef(false);
  useEffect(() => {
    // On every event after this one, the purchase events among them: which
    // lineup the sheet was opened from.
    register({ paywall_variant: lineup.variant });
    track('paywall_viewed', {
      offering: offeringId,
      boosted,
      after_session: afterSession,
      wall,
      default_plan: lineup.chosen,
      variant: lineup.variant,
      placement,
    });
    return () => {
      for (const seen of unreported.current.splice(0)) track('paywall_step_viewed', { step: seen, story: 'plan' });
      if (!converted.current) track('paywall_dismissed', { offering: offeringId });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * The plans, once the store has answered: each card with the store's own
   * figures, the lineup that ordered them, and the default as a selection,
   * so the default is never missing from `paywall_plan_selected`. Then
   * Meta's standard "View content", through AppsFlyer, with neutral words
   * only. Once per view.
   */
  const plansShown = useRef(false);
  useEffect(() => {
    if (!details || !loaded || kinds.length === 0 || plansShown.current) return;
    const chosen = firstChoice(lineup, kinds);
    const plan = plans[chosen];
    if (plan == null) return;
    plansShown.current = true;
    const shown: PlanShown = {
      plan: chosen,
      product_id: plan.product.id,
      price: plan.product.price,
      price_string: plan.priceString,
      currency: plan.product.currencyCode,
      intro:
        plan.intro?.kind === 'free-trial'
          ? 'free_trial'
          : plan.intro?.kind === 'pay-up-front'
            ? 'pay_up_front'
            : plan.intro?.kind === 'pay-as-you-go'
              ? 'pay_as_you_go'
              : 'none',
    };
    track('paywall_plans_shown', {
      offering: offeringId,
      trial: shown.intro === 'free_trial',
      default_plan: chosen,
      variant: lineup.variant,
      rc_offering: shelves[lineup.offering]?.identifier ?? shelves.standard?.identifier,
      plans_shown: [shown],
      currency: plan.product.currencyCode,
      placement,
    });
    track('paywall_plan_selected', { plan: chosen, default: true, variant: lineup.variant });
    logAppsFlyerEvent('af_content_view', {
      af_content_type: 'subscription',
      af_content_id: plan.product.id,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [details, loaded, shelves]);
  /** Meta's "Initiate checkout" has been sent on this visit. */
  const checkoutLogged = useRef(false);

  useEffect(() => {
    if (!__DEV__ || !loaded || plans[lineup.chosen] != null) return;
    // The diagnosis, at the moment it is knowable. Without it this
    // misconfiguration surfaces as a card nobody can explain.
    console.error(
      `[paywall] No ${lineup.chosen} plan on "${OFFERINGS[lineup.offering]}" or "${OFFERINGS.standard}", so the lineup's ` +
        `default (${lineup.variant}) cannot be sold. Check the ${PACKAGES.annual}/${PACKAGES.monthly} packages in RevenueCat.`,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  /**
   * The comeback discount, computed rather than asserted: the comeback
   * annual's first payment against the standard annual, both from the
   * store. Null when there is nothing to claim; then nothing on screen
   * claims a discount.
   */
  const discounted = firstChargeSavingPercent(plans.annual, shelves.standard?.annual ?? null) != null;
  const offerShown = boosted && discounted;

  useEffect(() => {
    if (!boosted || !discounted) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [boosted, discounted]);

  /**
   * The win-back, scheduled as the app is backgrounded with this screen open
   * and pulled back if she returns on her own. Once only, never after the
   * discount has been given, and never for somebody who skipped the paywall.
   */
  const sent = useRef(false);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'background') {
        if (sent.current || boosted || alternative || paywallSkipped()) return;
        const percent = winbackPercent.current;
        if (percent == null) return;
        sent.current = true;
        void notificationsAllowed().then((allowed) => {
          if (allowed) void scheduleWinback(percent, name);
        });
      } else if (next === 'active') {
        void cancelWinback();
      }
    });
    return () => subscription.remove();
  }, [boosted, name, alternative]);

  /**
   * The morning after: "Day 2 is ready", for somebody who did the first
   * session and left this screen without buying, at the time of her
   * reminder (or the hour she wakes).
   */
  useEffect(() => {
    if (!afterSession || wall) return undefined;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'background' || converted.current || paywallSkipped()) return;
      const next = nextDay();
      if (next == null || next.ahead === 0) return;
      const minutes = planReminderMinutes(planSettings().reminderMinutes, usualStartMinute(), wakeMinutes(next.at));
      void scheduleNextDayPush({ at: next.at + minutes * 60_000, day: next.day, name });
    });
    return () => subscription.remove();
  }, [afterSession, name, wall]);

  const close = () => {
    if (!wall && router.canGoBack()) router.back();
  };
  /** Bought or restored: a success buzz, then away. */
  const finish = () => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    markWelcomeOwed();
    close();
  };

  const submit = async (run: () => Promise<void>) => {
    if (active.current !== frame || submitting.current || reminder.busy || asking != null || (!details && !alternative)) return;
    submitting.current = true;
    setNotice(null);
    setBusy(true);
    try {
      await run();
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const start = async () => {
    const plan = alternative?.plan ?? plans[tier];
    if (!loaded || plan == null || !kinds.includes(tier)) return retry();
    track('paywall_cta_tapped', { offering: alternative ? OFFERINGS.offer : offeringId, plan: alternative ? 'annual' : tier });
    if (!checkoutLogged.current) {
      checkoutLogged.current = true;
      logAppsFlyerEvent('af_initiated_checkout', {
        af_content_type: plan.isLifetime ? 'lifetime' : 'subscription',
        af_content_id: plan.product.id,
      });
    }
    const result = await purchases.buy(plan).catch(() => ({ status: 'unavailable' as const }));
    if (result.status === 'purchased') {
      converted.current = true;
      if (alternative) track('exit_gift_purchased', { offering: OFFERINGS.offer, product: plan.product.id });
      // The reminder the rail promised, from the trial's own length.
      const trial = freeTrialOf(plan);
      if (trial != null) void remindBeforeTrialEnds(trial, plan.priceString, renewalOf(plan));
      finish();
      return;
    }
    // Backed out of the store's own sheet: "What stopped you?", once. Nothing
    // else is offered: no second price after a decline.
    if (result.status === 'cancelled') {
      if (!alternative && takeCancelQuestion()) setAsking(tier);
      return;
    }
    if (result.status === 'pending') {
      pendingPurchase.current = true;
      setNotice(t('offer.pending'));
      return;
    }
    if (result.status === 'failed') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setNotice(result.message);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setNotice(t('offer.storeUnreachable'));
  };

  const retry = async () => {
    if (!purchases.configured) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setNotice(t('offer.storeUnreachable'));
      return;
    }
    await fetchShelves(true);
  };

  const restore = async () => {
    const result = await purchases.restore().catch(() => ({ status: 'failed' as const }));
    if (result.status === 'restored') {
      converted.current = true;
      finish();
      return;
    }
    if (result.status === 'nothing-found') {
      setNotice(t('offer.nothingRestored'));
      return;
    }
    if (result.status === 'failed') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setNotice(t('offer.restoreFailed'));
    } else {
      setNotice(t('offer.storeUnreachable'));
    }
  };

  const select = (period: PaywallPeriod) => {
    if (active.current !== frame || submitting.current || reminder.busy || asking != null || period === tier || plans[period] == null) return;
    active.current = null;
    setNotice(null);
    Haptics.selectionAsync();
    setTier(period);
    track('paywall_plan_selected', { plan: period, variant: lineup.variant });
  };

  const skip = () => {
    if (active.current !== frame || submitting.current || reminder.busy || asking != null) return;
    active.current = null;
    if (wall) return onClose?.();
    if (paywallSkipped()) return close();
    if (alternative) {
      track('exit_gift_declined', { offering: OFFERINGS.offer, product: alternative.plan.product.id });
    } else if (Platform.OS === 'ios' && loaded && kinds.length > 0 && !unreachable && !pendingPurchase.current) {
      const offer = firstYearOffer(shelves.offer, { seen: giftSeen(), comeback: boosted, wall });
      if (offer) {
        markGiftSeen();
        setNotice(null);
        setAlternative(offer);
        track('exit_gift_shown', { offering: OFFERINGS.offer, product: offer.plan.product.id });
        return;
      }
    }
    markFreeStart();
    skipPaywall();
  };

  if (alternative && !firstLight) {
    return (
      <FirstYearDawn
        offer={alternative}
        busy={busy || reminder.busy}
        notice={notice}
        onBuy={() => void submit(start)}
        onRestore={() => void submit(restore)}
        onDecline={skip}
      />
    );
  }

  if (!details) {
    return (
      <PersonalPlan
        name={profileName}
        freeDays={week ? 7 : null}
        busy={busy || reminder.busy}
        onNext={() => {
          if (active.current !== frame || submitting.current || reminder.busy) return;
          active.current = null;
          setDetails(true);
        }}
        onSkip={skip}
      />
    );
  }

  const shownNotice = notice ?? (unreachable ? t('offer.storeUnreachable') : null);
  const storeState = storeStateOf({ loaded, unreachable: unreachable || !purchases.configured, kinds: kinds.length });

  /** The chosen plan's charges with their dates, and the line over the
   * button that says what the store's sheet will ask for. "Now" is read on
   * each render, so a page left open past midnight dates from the day the
   * sheet opens. */
  const stops = chargeTimeline(tier, plans[tier], now, TRIAL_REMINDER_DAYS, t, reminder.enabled && reminder.allowed);
  if (stops?.length === 3) stops[1].at = trialReminderAt(stops[2].at);
  const day = new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric' });
  const dayInYear = new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric', year: 'numeric' });
  const confirm = sheetLine(
    tier,
    plans[tier],
    now,
    t,
    t(Platform.OS === 'android' ? 'offer.sheet.storeGoogle' : 'offer.sheet.storeApple'),
    // A year on is the same day: the year says which.
    (at) => (new Date(at).getFullYear() === new Date(now).getFullYear() ? day : dayInYear).format(new Date(at)),
  );

  /**
   * "What stopped you?" answered. Recorded, and nothing new is offered: for
   * "It costs too much" the page points back to a cheaper way in it already
   * showed (the monthly's free week or lower first month, when this customer
   * can have it, or the one-time lifetime), by choosing it and bringing it
   * into view. No new price, no sheet, no timer (Guideline 5.6).
   */
  const answered = (reason: CancelReason | null) => {
    if (asking == null) return;
    track('purchase_cancel_reason', { reason: reason ?? 'dismissed', plan: asking, offering: offeringId });
    setAsking(null);
    if (reason !== 'price') return;
    const target = (['monthly', 'lifetime'] as const).find(
      (kind) =>
        kind !== asking &&
        kinds.includes(kind) &&
        (kind === 'monthly' ? hasIntroMonth(plans.monthly) || (plans.monthly != null && freeTrialOf(plans.monthly) != null) : plans.lifetime != null),
    );
    if (target == null) return;
    setTier(target);
    setReveal({ kind: target, at: Date.now() });
    track('paywall_cancel_reminded', { plan: target });
  };

  // The store answered and has none of the lineup's plans: the cards stay,
  // greyed, with the button that asks again, rather than a page with nothing
  // on it (which the plans step could not draw at all).
  const cards = kinds.length > 0 ? kinds : lineup.order.filter((kind) => kind !== 'weekly');
  const rows: PlansStepRow[] = cards.map((kind) => ({
    kind,
    plan: plans[kind],
    missing: loaded && plans[kind] == null,
  }));

  const onRedeemCode = purchases.canRedeemCode
    ? () => void submit(async () => {
        Haptics.selectionAsync();
        track('paywall_code_opened');
        await purchases.redeemCode().catch(() => setNotice(t('offer.storeUnreachable')));
      })
    : undefined;

  if (firstLight) {
    if (reviewing && review) return review(() => setReviewing(false));
    return (
      <>
        <Checkout
          key={alternative ? 'discount' : 'checkout'}
          now={now}
          rows={rows}
          selected={tier}
          alternative={alternative}
          busy={busy || reminder.busy}
          notice={notice}
          storeState={storeState}
          onSelect={select}
          onBuy={() => void submit(start)}
          onRetry={() => void submit(retry)}
          onRestore={() => void submit(restore)}
          onRedeemCode={onRedeemCode}
          onBack={review && !alternative ? () => setReviewing(true) : undefined}
          onSkip={skip}
        />
        <CancelQuestion visible={asking != null} onAnswer={answered} />
      </>
    );
  }

  return (
    <PlansStepDawn
      onBack={back}
      reminder={reminder}
      head={head}
      rows={rows}
      selected={tier}
      onSelect={select}
      leadBadge={offerShown ? t('offer.comebackBadge') : null}
      stops={stops}
      confirm={confirm}
      reveal={reveal}
      busy={busy || reminder.busy}
      onBuy={() => void submit(start)}
      onRetry={() => void submit(retry)}
      // The page says "can't reach the store" in its head when it cannot: the line over the button is for what a tap said.
      notice={storeState !== 'ready' ? notice : shownNotice}
      storeState={storeState}
      onRestore={() => void submit(restore)}
      // Apple's own offer-code sheet, never a field of ours (Guideline 3.1.1).
      onRedeemCode={onRedeemCode}
      onSkip={skip}>
      <CancelQuestion visible={asking != null} onAnswer={answered} inModal={wall} />
    </PlansStepDawn>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
});
