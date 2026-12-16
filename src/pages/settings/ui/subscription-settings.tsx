import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import CheckmarkBadge01Icon from '@hugeicons/core-free-icons/CheckmarkBadge01Icon';
import CreditCardIcon from '@hugeicons/core-free-icons/CreditCardIcon';
import GiftIcon from '@hugeicons/core-free-icons/GiftIcon';
import Refresh01Icon from '@hugeicons/core-free-icons/Refresh01Icon';
import Ticket01Icon from '@hugeicons/core-free-icons/Ticket01Icon';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Platform } from 'react-native';

import { cancelComebackPushes } from '@/entities/notifications';
import {
  askForPlans,
  clearBrowsingLapsed,
  lookingAround,
  openStoreSubscriptions,
  purchases,
  useAccessLapsed,
  useEntitled,
  usePassWindow,
  useReviewMode,
  useSubscription,
  type RestoreResult,
  type Subscription,
} from '@/entities/purchase';
import { OfferSheet, type PassSale } from '@/features/home-offer';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { usePassCheckout } from '@/widgets/pass-checkout';

import { endCancelPreview, useCancelPreview } from '../model/cancel-preview';
import { reviewStandIn, useLimitedOfferPreview } from '../model/review-mode';

import { CancelFlow } from './cancel-flow';
import { Row, Section } from './dawn-list';

/** How a renewing plan is named under the row, by its billing period. */
const RENEWS = {
  annual: 'cancel.row.renewsAnnual',
  monthly: 'cancel.row.renewsMonthly',
  weekly: 'cancel.row.renewsWeekly',
} as const;

const RESTORE_NOTICE = {
  restored: 'settings.subscription.restored',
  'nothing-found': 'offer.nothingRestored',
  failed: 'offer.restoreFailed',
  unavailable: 'offer.storeUnreachable',
} as const;

/**
 * The preview opens the flow by itself once Settings has finished rising: iOS
 * refuses to present a page while the form sheet under it is still moving.
 */
const PREVIEW_OPEN_MS = 700;

/** Past a page sheet's slide away: if iOS has not said it is gone by then,
 * it is taken as gone (`settled`). */
const MANAGE_FALLBACK_MS = 900;

/**
 * Settings → Subscription: the plan held, and the way to manage it.
 *
 * The store's row, one of three:
 *
 * - **renewing**: "Manage subscription", the plan and its renewal date. It
 *   opens the cancel flow (`CancelFlow`), which asks why first, and keeps
 *   "Cancel anyway" — the store's own page — one tap away on every screen;
 * - **renewal off**: the same row says so, with the date access lasts until,
 *   and opens the store's page straight away: there is nothing left to talk
 *   anybody out of;
 * - **lifetime**: a plain row that says it is theirs for good, and does nothing.
 *
 * Under it, **the 3-month pass** while one runs or waits to start: "3-month
 * pass · until {date}", a plain row, since one payment has nothing to manage.
 * Somebody whose only access is a pass has no "Manage subscription": no store
 * bills them.
 *
 * **Review mode** (the App Review account, `useReviewMode`): "Manage
 * subscription" over a stand-in subscription (`reviewStandIn`), so the cancel
 * flow and its budget offer can be reached, and "Special offers", which opens
 * the limited offer's three cards in a sheet of their own (`OfferSheet`) with
 * the store's prices, outside the hard wall.
 *
 * The section reads the store when it mounts and again whenever the app comes
 * back to the front (`useSubscription`), so a renewal turned off on the
 * store's page is on the row by the time the person is back.
 */
export function SubscriptionSettings() {
  const t = useT();
  const language = useLanguage();
  const router = useRouter();
  const entitled = useEntitled();
  const lapsed = useAccessLapsed();
  const real = useSubscription();
  const [restore, setRestore] = useState<RestoreResult['status'] | 'busy' | null>(null);
  const preview = useCancelPreview();
  const review = useReviewMode();
  const pass = usePassWindow();
  const offersPreview = useLimitedOfferPreview();
  const stored: Subscription | null | undefined = preview?.subscription ?? real;
  // The review account holds no store subscription; it gets the stand-in
  // once the store has said so (`null`, never while still asking).
  const held: Subscription | null | undefined = stored === null && review ? reviewStandIn() : stored;
  const [open, setOpen] = useState(false);
  const [offers, setOffers] = useState(false);
  /** "Cancel anyway" on iOS: the store's sheet waits for ours to have gone. */
  const manageOnDismiss = useRef(false);
  /** The offers sheet sells the 3-month pass through the checkout, whose
   * sheets are mounted inside it. */
  const checkout = usePassCheckout();
  const sale: PassSale = {
    buy: (plan, onPurchased) =>
      checkout.start(plan, {
        placement: 'limited_offer',
        onPurchased,
        onDone: () => setOffers(false),
      }),
    busy: checkout.busy,
    notice: checkout.notice,
  };

  const previewId = preview?.id;
  useEffect(() => {
    if (previewId == null) return undefined;
    const timer = setTimeout(() => setOpen(true), PREVIEW_OPEN_MS);
    return () => clearTimeout(timer);
  }, [previewId]);

  useEffect(() => {
    if (offersPreview == null) return undefined;
    const timer = setTimeout(() => setOffers(true), PREVIEW_OPEN_MS);
    return () => clearTimeout(timer);
  }, [offersPreview]);

  const now = Date.now();
  const passRunning = pass.startsAt != null && pass.expiresAt != null && pass.expiresAt > now;
  const offersRow = review;

  const offersSheet = (
    <OfferSheet visible={offers} kind="limited" onClose={() => setOffers(false)} pass={sale}>
      {checkout.sheet}
    </OfferSheet>
  );

  const restorePurchases = async () => {
    if (restore === 'busy') return;
    setRestore('busy');
    const result = await purchases.restore().catch(() => ({ status: 'failed' as const }));
    if (result.status === 'restored') void cancelComebackPushes();
    setRestore(result.status);
  };

  const seePlans = () => {
    if (lapsed) {
      router.back();
      clearBrowsingLapsed();
    } else if (lookingAround()) {
      router.back();
      askForPlans('settings');
    } else {
      router.replace('/offer');
    }
  };

  const date = (at: number) =>
    new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(at));

  /**
   * The flow's sheet has gone: on iOS, the moment it reports so, and in any
   * case once a slide away is over. The store's page opens then if "Cancel
   * anyway" asked for it, and a preview ends, so the row goes back to what
   * the store says. Safe to run twice.
   */
  const settled = () => {
    if (manageOnDismiss.current) {
      manageOnDismiss.current = false;
      if (held != null) void openStoreSubscriptions(held);
    }
    endCancelPreview();
  };

  const close = () => {
    setOpen(false);
    setTimeout(settled, MANAGE_FALLBACK_MS);
  };

  const cancelAnyway = () => {
    if (Platform.OS === 'ios') {
      // Apple's sheet is presented over the app's top screen, and ours is it
      // until it has slid away; `onDismissed` opens the store once it has.
      // The timer is the belt to that brace: whatever the sheet reports, the
      // tap on "Cancel anyway" always ends on the store's page.
      manageOnDismiss.current = true;
      setOpen(false);
      setTimeout(settled, MANAGE_FALLBACK_MS);
      return;
    }
    // Google Play is an app of its own: nothing here is in its way.
    setOpen(false);
    if (held != null) void openStoreSubscriptions(held);
    setTimeout(settled, MANAGE_FALLBACK_MS);
  };

  const rows: ReactNode[] = [];

  if (held === null && !passRunning) {
    rows.push(entitled ? (
      <Row
        key="access"
        icon={CreditCardIcon}
        label={t('cancel.row.manage')}
        hint={t('settings.subscription.active')}
        trailingIcon={ArrowUpRight01Icon}
        onPress={() => void openStoreSubscriptions(null)}
      />
    ) : (
      <Row
        key="plans"
        icon={CreditCardIcon}
        label={t('widgets.sessionLookingCta')}
        hint={t(lapsed ? 'settings.subscription.expired' : 'settings.subscription.free')}
        disabled={restore === 'busy'}
        onPress={seePlans}
      />
    ));
  } else if (held != null && held.kind === 'lifetime') {
    rows.push(
      <Row key="store" icon={CheckmarkBadge01Icon} label={t('cancel.row.lifetime')} hint={t('cancel.row.lifetimeHint')} />,
    );
  } else if (held != null) {
    const subscription = held;
    const renewing = subscription.willRenew;
    const hint = (() => {
      if (subscription.expiresAt == null) return t('cancel.row.manageHint');
      if (!renewing) return t('cancel.row.ends', { date: date(subscription.expiresAt) });
      if (subscription.periodType === 'trial') return t('cancel.row.trial', { date: date(subscription.expiresAt) });
      return t(RENEWS[subscription.period === 'lifetime' ? 'annual' : subscription.period], {
        date: date(subscription.expiresAt),
      });
    })();
    rows.push(
      <Row
        key="store"
        icon={CreditCardIcon}
        label={t('cancel.row.manage')}
        hint={hint}
        trailingIcon={renewing ? ArrowRight01Icon : ArrowUpRight01Icon}
        accessibilityHint={renewing ? undefined : t(Platform.OS === 'ios' ? 'cancel.anywayHintIos' : 'cancel.anywayHintAndroid')}
        onPress={() => {
          if (renewing) setOpen(true);
          else void openStoreSubscriptions(subscription);
        }}
      />,
    );
  }

  if (passRunning && pass.startsAt != null && pass.expiresAt != null) {
    // Queued behind a subscription, it says when it starts; running, when it ends.
    const label =
      pass.startsAt > now
        ? t('pass.settings.queued', { date: date(pass.startsAt) })
        : t('pass.settings.row', { date: date(pass.expiresAt) });
    rows.push(<Row key="pass" icon={Ticket01Icon} label={label} hint={t('pass.settings.hint')} />);
  }

  if (offersRow) {
    rows.push(
      <Row
        key="offers"
        icon={GiftIcon}
        label={t('pass.settings.specialOffers')}
        onPress={() => setOffers(true)}
      />,
    );
  }

  rows.push(
    <Row
      key="restore"
      icon={Refresh01Icon}
      label={t('offer.restore')}
      hint={restore == null || restore === 'busy' ? undefined : t(RESTORE_NOTICE[restore])}
      accessory={restore === 'busy' ? <ActivityIndicator /> : undefined}
      disabled={restore === 'busy' || checkout.busy}
      onPress={() => void restorePurchases()}
    />,
  );

  // A pass alone is not a subscription: with no store billing them, the
  // section is named for what they have.
  const passOnly = held == null && passRunning && !offersRow;

  return (
    <>
      <Section title={t(passOnly ? 'pass.settings.section' : 'cancel.row.section')}>{rows}</Section>

      {held != null && held.kind === 'subscription' && (
        <CancelFlow
          visible={open}
          held={held}
          preview={preview}
          onClose={close}
          onCancelAnyway={cancelAnyway}
          onDismissed={settled}
        />
      )}
      {offersSheet}
    </>
  );
}
