import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { notificationsAllowed, requestNotificationAccess, setOfferPushes, trialReminderAt } from '@/entities/notifications';
import {
  afterFeedback, afterSheet, canOfferDiscount, closesAt, discount, openDiscount, oweCompletion, permissionResult, seen, take, updateDiscount,
  useDiscount, valid, type Reason, type SellingStep,
} from '@/entities/offer';
import { exerciseById } from '@/entities/program';
import {
  getPerson, nextOf, programmeCopy, programmeStart, requestDoctorWarning, savePerson, sessionName,
  stopHeld, type Programme, type SessionId,
} from '@/entities/programme';
import { PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import {
  OFFERINGS, closePlans, freeAvailable, freeSession, offerSeated, programmePlansRequest, purchases, requestProgrammeScreen,
  spendSample, useEntitled, usePlansAsked, useProgrammeRequest, type PaywallPeriod, type Plan,
} from '@/entities/purchase';
import { deadlineText, setCheckingOut, useOfferClock } from '@/features/first-session';
import { freeTrialOf, remindBeforeTrialEnds, renewalOf } from '@/features/home-offer';
import { programmeSession } from '@/features/next-session';
import { useRenewalAlert } from '@/features/renewal-alert';
import { ROUTINE_STILLS } from '@/shared/config';
import { featureFlag, track } from '@/shared/lib/analytics';
import { logAppsFlyerEvent } from '@/shared/lib/appsflyer';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { RootModal } from '@/shared/ui/root-modal';

import { logPlan, logView, periods, useProgrammeStore } from '../model/programme-store';
import { receiptFor } from '../model/receipt';
import { canOpenFree, pendingPrice, useWallStep } from '../model/wall-step';
import { ProgrammeFollowup } from './first-light/programme-followup';
import { ProgrammeSheet, type Action } from './first-light/programme-sheet';
import { ProgrammeRun } from './programme-run';

const action = (label: string, run: () => void): Action => ({ label, run });

function lockedOrigin(programme: Programme) {
  const request = programmePlansRequest();
  if (!request) return null;
  const { target } = request;
  const routine = target && 'routine' in target ? target.routine : undefined;
  const now = Date.now();
  const included = target && programme.sessions.some(({ id }) => id === routine ||
    ('exercise' in target && programmeSession(programme, id, now, []).steps.some(step => step.exerciseId === target.exercise)));
  return { title: target?.title, routine, included };
}

function endPermission(granted: boolean) {
  const person = getPerson();
  if (!person || stopHeld(person)) return;
  updateDiscount(permissionResult(discount(), granted, Date.now()));
  setOfferPushes(granted);
  if (person.offers !== granted) savePerson({ ...person, offers: granted });
}

export function ProgrammeWall({ programme }: { programme: Programme }) {
  const held = stopHeld(programme.person);
  const entitled = useEntitled();
  const request = useProgrammeRequest();
  const asked = usePlansAsked();
  const { step, move } = useWallStep();
  const [origin, setOrigin] = useState<ReturnType<typeof lockedOrigin>>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const submitting = useRef(false);
  const logged = useRef(false);
  const playerBack = useRef<(() => void) | null>(null);
  const reminder = useRenewalAlert();
  const store = useProgrammeStore(!held && !entitled);
  const state = useDiscount();
  const now = useOfferClock(state.deadline);
  const t = useT();
  const language = useLanguage();
  const go = useCallback((target: SellingStep | null) => {
    setNotice(null);
    if (target === 'keep') take('keep');
    if (target === 'done' && seen('done')) target = null;
    if (target === 'free' && !freeAvailable()) target = null;
    if (!target || target === 'free') {
      closePlans();
      requestProgrammeScreen(null);
    }
    move(target);
  }, [move]);

  useEffect(() => {
    const show = () => {
      if (AppState.currentState === 'background') return;
      if (held) {
        take('intro');
        if (asked || request) requestDoctorWarning();
        go(null);
        return;
      }
      if (!step && discount().permissionAt != null) endPermission(false);
      if (!entitled && request === 'free' && canOpenFree(step, submitting.current) && freeAvailable()) {
        if (step === 'permission') endPermission(false);
        go('free');
        return;
      }
      if (!entitled && !submitting.current && request === 'push' && step !== 'free' && step !== 'push' && valid(discount(), Date.now())) {
        go('push');
        return;
      }
      if (step) {
        if (entitled && !submitting.current && step !== 'paid' && step !== 'play') go(null);
        return;
      }
      if (entitled) return;
      const pending = pendingPrice();
      if (request === 'push' || request === 'card') {
        go(valid(discount(), Date.now()) ? request : null);
      } else if (pending && pending !== 'pay') {
        go(pending);
      } else if (asked || request === 'free' || pending === 'pay') {
        const again = pending !== 'pay';
        setOrigin(lockedOrigin(programme));
        store.select('annual');
        logged.current = false;
        logView(again, freeSession() === 'used');
        go(again ? 'again' : 'pay');
      }
    };
    show();
    const sub = AppState.addEventListener('change', show);
    return () => sub.remove();
  }, [held, asked, request, entitled, step, go]);

  const { stock, kind } = store;
  const focusedPlan = (step === 'done' || step === 'next') && stock?.plans.annual ? 'annual' : kind;
  const plan = stock?.plans[focusedPlan];
  const gift = stock?.gift;
  const source = step === 'price' || step === 'done' || step === 'card' || step === 'push' ? step : null;
  const canOffer = !!gift && canOfferDiscount(state, now);
  const discounted = !!source && canOffer;
  const loggedSource = useRef<string | null>(null);
  useEffect(() => {
    if (!stock || entitled || busy) return;
    if (step === 'price' && !canOffer) go(stock.plans.monthly ? 'month' : 'dates');
    if (step === 'month' && !stock.plans.monthly) go('dates');
  }, [step, stock, canOffer, entitled, busy, go]);
  useEffect(() => {
    if ((step === 'pay' || step === 'again') && plan && !logged.current) {
      logged.current = true;
      take('pay');
      logPlan(plan, kind, step === 'again');
    }
    if (!source) loggedSource.current = null;
    if (!source || !discounted || loggedSource.current === source) return;
    loggedSource.current = source;
    openDiscount();
    track('programme_discount', { source, action: 'shown' });
  }, [step, source, discounted, gift, state.deadline, kind, plan]);

  if (!step || held) return null;
  const copy = programmeCopy(programme, language, now);
  const scene = programme.scene;
  const next = nextOf(programme, now, programmeStart(), freeSession() === 'used' ? [programme.free.id] : []);
  const id = next?.session.id ?? programme.free.id;
  const nextScene = ROUTINE_STILLS[id] ? id : scene;
  const session = sessionName(programme, id, language);
  const following = next?.start && next.start >= now ? t('sell.following', { session, when: deadlineText(next.start, now, language) })
    : t('sell.followingAny', { session });
  const close = () => go(null);
  const exit = action(t('sell.notNow'), close);
  const home = action(t('sell.keep.later'), close);
  const submit = async (work: () => Promise<void>) => {
    if (submitting.current || stopHeld(getPerson())) return;
    submitting.current = true;
    setCheckingOut(true);
    setBusy(true);
    setNotice(null);
    try {
      await work();
    } catch {
      setNotice(t('offer.storeUnreachable'));
    } finally {
      submitting.current = false;
      setCheckingOut(false);
      setBusy(false);
    }
  };
  const restore = () => void submit(async () => {
    const result = await purchases.restore();
    if (result.status === 'restored') go('paid');
    else setNotice(t(result.status === 'nothing-found' ? 'offer.nothingRestored' : 'offer.restoreFailed'));
  });
  const buy = (product: Plan, cut = false) => void submit(async () => {
    if (product.period === 'pass' || purchases.entitled()) return;
    if (cut && !valid(discount(), Date.now())) {
      go(step === 'price' && stock?.plans.monthly ? 'month' : 'dates');
      return;
    }
    track('paywall_cta_tapped', { offering: cut ? OFFERINGS.offer : product.period === 'annual' ? OFFERINGS.trial : OFFERINGS.standard, plan: product.period });
    logAppsFlyerEvent('af_initiated_checkout', {
      af_content_type: product.isLifetime ? 'lifetime' : 'subscription', af_content_id: product.product.id,
    });
    const result = await purchases.buy(product);
    if (result.status === 'purchased') {
      if (source && discounted) track('programme_discount', { source, action: cut ? 'purchased' : 'trial' });
      const trial = freeTrialOf(product);
      if (trial) void remindBeforeTrialEnds(trial, product.priceString, renewalOf(product));
      go('paid');
    } else if (result.status === 'cancelled') {
      if (source && discounted) track('programme_discount', { source, action: 'cancelled' });
      if ((step === 'pay' || step === 'again') && take('sheet')) go('sheet');
      else close();
    } else {
      setNotice(result.status === 'failed' ? result.message : t(result.status === 'pending' ? 'offer.pending' : 'offer.storeUnreachable'));
    }
  });
  const bill = (period: PaywallPeriod, product: Plan) => receiptFor(period, product, now, language, t,
    Platform.OS === 'android', programme.person.reminders && reminder.enabled && reminder.allowed ? trialReminderAt : null);
  const common = { exit, busy, notice };
  const payment = { ...common, restore };
  const cancel = (answer: Reason | 'dismissed') => {
    track('programme_checkout_answered', { answer });
    track('purchase_cancel_reason', { reason: answer, plan: kind, offering: OFFERINGS.trial });
    if (answer === 'dismissed') return close();
    const target = afterSheet(answer, {
      free: freeAvailable(), kept: seen('keep'), lifetime: !!stock?.plans.lifetime,
      monthly: !!stock?.plans.monthly, state, now: Date.now(),
      discount: !!gift && featureFlag('programme_checkout_discount') !== false,
    });
    if (answer === 'price') store.select('annual');
    go(target);
  };
  const feedback = (answer: Parameters<typeof afterFeedback>[0]) => {
    if (answer === 'hurt') {
      offerSeated();
      oweCompletion(false);
      updateDiscount({ quiet: true });
    } else if (answer === 'boring') spendSample();
    else if (step === 'felt') updateDiscount({ quiet: false });
    go(afterFeedback(answer));
  };
  const leave = () => {
    if (busy) return;
    if (playerBack.current) return playerBack.current();
    if (step === 'permission') endPermission(false);
    if (step === 'sheet') return cancel('dismissed');
    if (step === 'plans' || step === 'keep') return go(origin ? 'again' : 'pay');
    if (step === 'pay' || step === 'again') {
      track('paywall_dismissed', { offering: OFFERINGS.trial });
      if (step === 'pay' && freeAvailable() && !seen('keep')) return go('keep');
    }
    if (step === 'felt') oweCompletion(false);
    if (source && discounted) {
      track('programme_discount', { source, action: 'declined' });
      updateDiscount({ declined: true, ...(source === 'card' || source === 'push' ? { hidden: true } : {}) });
    }
    close();
  };
  const render = () => {
    switch (step) {
      case 'free':
      case 'play':
        return <ProgrammeRun programme={programme} paid={step === 'play'} next={id} go={go} back={playerBack} />;
      case 'paid': {
        const done = freeSession() === 'used';
        return <ProgrammeFollowup scene={done ? nextScene : scene} title={t(done ? 'sell.opened' : 'sell.paid')}
          sub={done ? following : t('sell.paid.body')} exit={action(t('sell.later'), close)}
          primary={action(t('sell.start'), () => go('play'))} />;
      }
      case 'sheet': {
        const options: Reason[] = ['price', 'subscription', 'charge', 'try', 'other'];
        return <ProgrammeFollowup title={t('sell.sheet')} exit={action(home.label, leave)}
          answers={options.filter(key => key !== 'try' || freeAvailable()).map(key => action(t(`sell.sheet.${key}`), () => cancel(key)))} />;
      }
      case 'keep':
        return <ProgrammeFollowup title={t('sell.keep')} sub={t('sell.keep.body', { goal: copy.goal })} scene={scene}
          busy={busy} notice={notice} back={leave} exit={action(home.label, () => {
            track('programme_exit_answered', { answer: 'later' });
            close();
          })} primary={action(t('sell.keep.try'), () => {
            track('programme_exit_answered', { answer: 'try' });
            go('free');
          })} secondary={canOffer && !state.deadline ? action(t('sell.keep.tell'), () => void submit(async () => {
            track('programme_exit_answered', { answer: 'tell' });
            updateDiscount({ asked: true, permissionAt: Date.now() });
            if (!(await notificationsAllowed())) return go('permission');
            endPermission(true);
            close();
          })) : undefined} />;
      case 'permission':
        return <ProgrammeFollowup prompt="permission" title={t('sell.permission')} sub={t('sell.permission.body')} busy={busy} notice={notice}
          exit={action(t('sell.permission.no'), leave)} primary={action(t('sell.permission.yes'), () => void submit(async () => {
            endPermission(await requestNotificationAccess());
            close();
          }))} />;
      case 'felt':
        return <ProgrammeFollowup title={t('sell.felt')} exit={action(home.label, leave)}
          answers={(['easy', 'right', 'hard', 'hurt'] as const).map(key => action(t(`sell.felt.${key}`), () => feedback(key)))} />;
      case 'early':
        return <ProgrammeFollowup title={t('sell.early')} exit={home}
          answers={(['pain', 'time', 'boring'] as const).map(key => action(t(`sell.early.${key}`), () => feedback(key === 'pain' ? 'hurt' : key)))} />;
      case 'softer':
        return <ProgrammeFollowup prompt="softer" title={t('sell.softer')} sub={t(freeSession() === 'seated' ? 'sell.softer.body' : 'sell.rest')}
          exit={home} primary={action(t('sell.softer.ok'), close)} />;
      case 'plans':
        return <ProgrammeSheet {...common} title={t('paymentCare.otherPlans')} exit={action(t('common.back'), leave)}
          redeem={purchases.canRedeemCode ? () => void submit(async () => { await purchases.redeemCode(); }) : undefined}
          options={periods.flatMap(period => {
            const product = stock?.plans[period];
            return product ? [{ bill: bill(period, product), selected: kind === period, run: () => {
              track('paywall_plan_selected', { plan: period, variant: 'yearly' });
              store.select(period);
              leave();
            } }] : [];
          })} />;
      case 'month':
      case 'once': {
        const period = step === 'month' ? 'monthly' : 'lifetime';
        const product = stock?.plans[period];
        if (!product) break;
        const receipt = bill(period, product);
        return <ProgrammeSheet {...payment} title={t(step === 'month' ? 'sell.month' : 'sell.once')}
          sub={step === 'month' ? receipt.option : t('sell.once.body', { price: receipt.price })}
          exit={action(t('paymentCare.noThanks'), close)} scene={scene} lines={copy.lines} terms={receipt.terms}
          primary={action(receipt.action, () => buy(product))} />;
      }
    }
    const annual = stock?.plans.annual;
    if (discounted && gift) {
      const deadline = deadlineText(state.deadline ?? closesAt(now), now, language);
      const price = gift.intro;
      const full = gift.price;
      const done = step === 'done';
      const trial = done && annual?.intro?.kind === 'free-trial' ? bill('annual', annual) : null;
      const terms = trial ? t('sell.choice', { price, full, period: trial.detail, renewal: trial.price })
        : t('sell.deal', { price, full });
      return <ProgrammeSheet {...payment} title={done ? t('sell.done') : t('sell.discount', { price })}
        sub={done ? undefined : t('sell.until', { deadline })} scene={done ? nextScene : scene}
        previousPrice={done ? undefined : full} lines={done ? undefined : copy.lines}
        following={done ? following : undefined} until={done ? t('sell.untilDone', { deadline }) : undefined}
        exit={action(step === 'price' ? t('paymentCare.noThanks') : exit.label, leave)}
        terms={terms}
        billedPrice={done ? price : undefined}
        primary={action(done ? t('sell.cut', { price, full }) : t('sell.buyYear', { price }), () => buy(gift.plan, true))}
        secondary={trial && annual ? action(trial.action, () => buy(annual)) : undefined} />;
    }
    const again = step === 'again';
    const key = origin?.routine;
    const routine = key && (key === 'aching' || Object.hasOwn(PROTOCOLS_BY_ID, key)) ? key as SessionId : null;
    const title = step === 'done' ? t('sell.done') : step === 'next' ? t('sell.next') : step === 'dates' ? t('sell.dates')
      : again && origin?.title ? t(origin.included ? 'sell.again' : 'sell.extra', { session: origin.title }) : copy.title;
    const sub = step === 'done' ? undefined : step === 'next' ? t('sell.next.body', { main: session })
      : step === 'dates' ? undefined : again && origin?.title ? t(origin.included ? 'sell.again.body' : 'sell.extra.body') : copy.sub;
    const lines = again && routine ? programmeSession(programme, routine, now, []).steps.map(move => exerciseById(move.exerciseId).title) : copy.lines;
    const receipt = plan && bill(focusedPlan, plan);
    const checkout = step === 'pay' || again;
    const picture = again && routine && ROUTINE_STILLS[routine] ? routine : step === 'done' ? nextScene : scene;
    return <ProgrammeSheet {...payment} exit={action(exit.label, leave)} title={title} sub={sub} scene={picture}
      name={step === 'pay' ? programme.person.name.trim() : undefined} following={step === 'done' ? following : undefined}
      lines={checkout ? lines : undefined} terms={receipt?.terms} receipt={receipt ?? undefined} details={step === 'dates'}
      other={checkout ? () => go('plans') : undefined}
      notice={notice ?? (!receipt && !store.loading ? t('paymentCare.plansUnavailable') : null)}
      primary={receipt && plan ? action(receipt.action, () => buy(plan))
        : action(t(store.loading ? 'offer3.state.loading' : 'offer3.state.retry'), () => void store.reload())} />;
  };
  return (
    <RootModal animationType="none" statusBarTranslucent onRequestClose={leave}>
      <GestureHandlerRootView key={step} style={s.full}>{render()}</GestureHandlerRootView>
    </RootModal>
  );
}

const s = StyleSheet.create({ full: { flex: 1 } });
