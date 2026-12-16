import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { checkWidgetPresence, requestWidgetPin } from '@/features/home-widget';
import { SignInOptions, type EmailSheetPreview } from '@/features/sign-in';
import { healthAvailable, type HealthSummary } from '@/entities/health';
import { firstName, profileEmail, setProfileEmail, useProfileName } from '@/entities/profile';
import { isWeekTrial, trialDay, useTrialWindow, useWelcomeOwed } from '@/entities/purchase';
import { accountSaved, deferAccount, finishSetup, settleAccount, useAccountOwed, useSetupPending } from '@/entities/session';
import { fonts, meterColors, palette } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT, type Key } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { Action } from '@/shared/ui/dawn';

import { EmailStep } from './email-step';
import { HealthStep } from './health-step';
import { TrialStart } from './trial-start';
import { WidgetGuideArt, WidgetPreview, type GuideStep } from './widget-guide';
import { WidgetNudgeSheet } from './widget-nudge-sheet';

type SetupStep = 'save' | 'email' | 'health' | 'widget' | GuideStep;

const ORDER: readonly SetupStep[] = ['save', 'email', 'health', 'widget', 'hold', 'edit', 'search'];

/** How often, and how far apart, a widget just added is looked for again. */
const RECHECKS = 3;
const RECHECK_MS = 800;

/** Apple's relay for someone who hid their address at "Sign in with Apple". */
const PRIVATE_RELAY = /@privaterelay\.appleid\.com$/i;

/** An address we can write to that the person chose to show us: one from
 * Google, from an emailed code, or from Apple when they did not hide it. */
function realEmail(address: string): boolean {
  return address !== '' && !PRIVATE_RELAY.test(address);
}

const GUIDE: Readonly<Record<GuideStep, { title: Key; body: Key; n: number }>> = {
  hold: { title: 'setup.widget.holdTitle', body: 'setup.widget.holdBody', n: 1 },
  edit: { title: 'setup.widget.editTitle', body: 'setup.widget.editBody', n: 2 },
  search: { title: 'setup.widget.searchTitle', body: 'setup.widget.searchBody', n: 3 },
};

/**
 * What comes after the first purchase and the first session, in order: save
 * the plan to an account, an email address for anyone without a real one on
 * file, Health and the widget, and then Home: setup ends there, with nothing
 * started for them. Day 1 came first (`useDayOneAhead` holds this back), so
 * each screen is asked of somebody who has already felt the app work.
 *
 * Trimmed to what earns its place: no founders' note and no "Rate Walkito"
 * (the rating is asked after the third finished session), and no watch
 * questions (the watch's sync guide is not part of the first run). Email,
 * Health and the widget are one screen each with a visible "Skip".
 *
 * **Signing in is skippable on iPhone only** ("Not now"). On Android it is required: only an account
 * goes on, by Google or an emailed code. If it fails for a reason that is not
 * the person's (no network, a server or Google down) "Continue for now"
 * appears, and the screen comes back on its own at the next launch
 * (`deferAccount`). On iPhone, closing Apple's sheet goes on: App Review
 * requires an account to stay optional when what was bought is not tied to one
 * (5.1.1(v), 3.1.2(a)), and the subscription here belongs to the Apple ID.
 *
 * **Health's "Skip" is new** and sits under its button, which still opens the
 * system's own sheet. App Review once rejected a skip beside the onboarding's
 * Health ask (5.1.1(iv)); this one is a plain way past a request that has not
 * been made, so keep an eye on the review notes.
 *
 * The email address step stays optional (5.1.1(x)), and is skipped for
 * anyone whose real address came with signing in.
 *
 * **The widget is checked, not assumed.** Where the system can say whether it
 * is on the Home Screen (`checkWidgetPresence`), the walkthrough's "Finish",
 * Android's pin sheet and any return to the app during the widget steps ask
 * it. There: setup ends. Not there: one kind sheet
 * offers the walkthrough again or "Maybe later", once per walkthrough. When it
 * cannot be known (a binary without the module) setup ends as it always did.
 */
export function SetupPage() {
  const trial = useTrialWindow();
  const welcome = useWelcomeOwed();
  const accountOwed = useAccountOwed();
  if (!accountOwed && welcome && trial != null && isWeekTrial(trial) && trialDay() === 1) return <TrialStart />;
  return <AccountSetup />;
}

function AccountSetup() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const colors = palette[scheme];
  const meter = meterColors[scheme];
  const t = useT();
  const name = firstName(useProfileName());

  const [step, setStep] = useState<SetupStep | null>(null);
  const [health, setHealth] = useState<HealthSummary | null>(null);
  /** Google is not on this phone: email is the way in. */
  const [platformShown, setPlatformShown] = useState(true);
  /** Signing in failed for a reason that was not theirs: a way on appears. */
  const [deferReason, setDeferReason] = useState<'offline' | 'server' | null>(null);
  /** Development only (`?authPreview=`): Android's states on any simulator,
   * and the email sheet open on a stage. */
  const [devAndroid, setDevAndroid] = useState(false);
  const [emailPreview, setEmailPreview] = useState<EmailSheetPreview | null>(null);
  const android = Platform.OS === 'android' || devAndroid;
  /** The widget step's answer from the system: not there yet, the sheet
   * asking again. */
  const [nudge, setNudge] = useState(false);
  /** It is there: setup has ended, and no later return re-checks it. */
  const [added, setAdded] = useState(false);
  /** Android's pin sheet was opened: the next return to the app is its answer. */
  const pinAsked = useRef(false);
  /** The latest answer is the one acted on: a slow check overtaken by a newer
   * one is dropped. */
  const checks = useRef(0);

  // Only an account owed from an earlier launch, the rest done: that one
  // screen, and then straight back to the app with no session started.
  const setupPending = useSetupPending();
  const accountOwed = useAccountOwed();
  const [owedOnly] = useState(() => !setupPending && accountOwed);
  const order = owedOnly ? (['save'] as const) : ORDER;

  const skip = (candidate: SetupStep, saved: boolean): boolean => {
    switch (candidate) {
      case 'save':
        return saved;
      // Somebody whose real address came with signing in (Google, an emailed
      // code, Apple when they did not hide it), or who gave it before, is not
      // asked again. Apple's relay address is not one they chose to give.
      case 'email':
        return realEmail(profileEmail());
      case 'health':
        return !healthAvailable();
      default:
        return false;
    }
  };

  // The first screen waits on one question: is this phone already signed in
  // to an account? Somebody who came back through "Already have an account"
  // has nothing to save.
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let live = true;
    void accountSaved().then((answer) => {
      if (!live) return;
      setSaved(answer);
      // Signed in since, on this launch or another: nothing is owed. With
      // nothing else left, the guard takes them back to the app.
      if (answer) settleAccount();
      setStep(order.find((candidate) => !skip(candidate, answer)) ?? (owedOnly ? null : 'widget'));
    });
    return () => {
      live = false;
    };
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step != null) track('setup_step_viewed', { step });
  }, [step]);

  // Development: `walkito.dev://?authPreview=<state>` shows a state of the save
  // screen on the simulator without signing in: apple, android (Google not on
  // the phone), deferred (the way on after a failure), email, code, existing.
  useEffect(() => {
    if (!__DEV__) return undefined;
    const onUrl = (url: string | null | undefined) => {
      // `?widgetPreview=ask|hold|edit|search|nudge`: the widget steps, and the
      // sheet asking again, without adding a widget.
      const widget = url?.match(/[?&]widgetPreview=(ask|hold|edit|search|nudge)\b/)?.[1];
      if (widget != null) {
        setNudge(widget === 'nudge');
        setStep(widget === 'ask' ? 'widget' : widget === 'nudge' ? 'search' : (widget as GuideStep));
        return;
      }
      const state = url?.match(/[?&]authPreview=([\w-]+)/)?.[1];
      if (state == null) return;
      const example = 'you@example.com';
      setStep('save');
      setDevAndroid(state === 'android' || state === 'deferred');
      setPlatformShown(state !== 'android' && state !== 'deferred');
      setDeferReason(state === 'deferred' ? 'offline' : null);
      setEmailPreview(
        state === 'email'
          ? { stage: 'address', email: '' }
          : state === 'code'
            ? { stage: 'code', email: example }
            : state === 'existing'
              ? { stage: 'code', email: example, existing: true }
              : null,
      );
    };
    void Linking.getInitialURL()
      .then(onUrl)
      .catch(() => undefined);
    const subscription = Linking.addEventListener('url', ({ url }) => onUrl(url));
    return () => subscription.remove();
  }, []);

  /** The end of setup: the guard takes them to Home, where it ends. No session
   * is started for them; Home's own button is there. */
  const done = () => {
    // An account owed from an earlier launch is not a second setup.
    if (!owedOnly) track('setup_completed');
    finishSetup();
  };

  const next = () => {
    if (step == null) return;
    const from = order.indexOf(step);
    const following = order.slice(from + 1).find((candidate) => !skip(candidate, saved));
    if (following == null) {
      done();
      return;
    }
    setStep(following);
  };

  /** Whatever the save screen ended with, on iPhone: it goes on. */
  const declined = (outcome: 'cancelled' | 'unavailable' | 'failed') => {
    track('setup_account_declined', { platform: Platform.OS === 'ios' ? 'ios' : 'android', outcome });
    if (!android) {
      next();
      return;
    }
    // Android: an account is required. A cancel stays here; Google missing
    // from the phone leaves email as the way in; a failure has already
    // offered a way on (`onFailure`).
    if (outcome === 'unavailable') setPlatformShown(false);
  };

  const addWidget = async () => {
    Haptics.selectionAsync();
    // Android's launcher can pin it with a sheet of its own; iPhone is walked
    // through it, because iOS lets nothing but the person add a widget.
    if (await requestWidgetPin()) {
      track('widget_add', { result: 'pinned' });
      pinAsked.current = true;
      return;
    }
    setStep('hold');
  };

  /**
   * Asks the system whether the widget is on the Home Screen, and acts on it:
   * there, setup ends; not there, the sheet asking again, except on a
   * plain return to the app (they may be half-way through adding it).
   * Unknown: "Finish" and the pin sheet end setup as they always did.
   */
  const verify = async (moment: 'finish' | 'return' | 'pin') => {
    const check = ++checks.current;
    // Right after the pin sheet or the Home Screen, the launcher and WidgetKit
    // can take a moment to list a widget just added: asked a few times then.
    let placed = await checkWidgetPresence();
    for (let retry = 0; moment !== 'finish' && placed?.length === 0 && retry < RECHECKS; retry += 1) {
      await new Promise((resolve) => setTimeout(resolve, RECHECK_MS));
      if (check !== checks.current) return;
      placed = await checkWidgetPresence();
    }
    if (check !== checks.current) return;
    if (placed == null) {
      if (moment !== 'return') done();
      return;
    }
    const there = placed.length > 0;
    if (there || moment !== 'return') track('widget_add_checked', { placed: there, moment });
    if (there) {
      setNudge(false);
      setAdded(true);
      done();
      return;
    }
    if (moment === 'return') return;
    track('widget_nudge_shown');
    setNudge(true);
  };

  // Coming back to the app during the widget steps: that is when a widget
  // added on the Home Screen (or through Android's pin sheet) is first seen.
  const onWidgetSteps = step === 'widget' || step === 'hold' || step === 'edit' || step === 'search';
  useEffect(() => {
    if (!onWidgetSteps || added) return undefined;
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') return;
      const moment = pinAsked.current ? 'pin' : 'return';
      pinAsked.current = false;
      void verify(moment);
    });
    return () => subscription.remove();
    // `verify` reads only refs and setters; the listener follows the steps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onWidgetSteps, added]);

  const nudgeAgain = () => {
    track('widget_nudge_answered', { choice: 'again' });
    setNudge(false);
    if (Platform.OS === 'android') {
      void addWidget();
      return;
    }
    setStep('hold');
  };

  const nudgeLater = () => {
    track('widget_nudge_answered', { choice: 'later' });
    setNudge(false);
    done();
  };

  if (step == null) return <View style={styles.root} />;

  const guide = step === 'hold' || step === 'edit' || step === 'search' ? GUIDE[step] : null;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 18, paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
      <Animated.View key={step} entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)} style={styles.body}>
        {step === 'save' && (
          <ScrollView contentContainerStyle={styles.copy}>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.foreground }]}>
              {name !== '' ? t('setup.save.keepNamed', { name }) : t('setup.save.keep')}
            </Text>
            <Text style={[styles.blurb, { color: meter.caption }]}>
              {t('setup.save.blurb')}
            </Text>
          </ScrollView>
        )}

        {step === 'email' && <EmailStep onDone={next} />}

        {step === 'health' && (
          <HealthStep name={name} summary={health} onConnected={setHealth} onNext={next} onSkip={() => {
            track('setup_health_skipped');
            next();
          }} />
        )}

        {step === 'widget' && (
          <ScrollView contentContainerStyle={styles.center}>
            <WidgetPreview />
            <Text style={[styles.title, styles.centerText, { color: colors.foreground }]}>{t('setup.widget.title')}</Text>
            <Text style={[styles.blurb, styles.centerText, { color: meter.caption }]}>{t('setup.widget.blurb')}</Text>
          </ScrollView>
        )}

        {guide != null && (
          <ScrollView contentContainerStyle={styles.center}>
            <Text style={[styles.meta, { color: meter.caption }]}>{t('setup.widget.stepOf', { n: guide.n, total: 3 })}</Text>
            <WidgetGuideArt step={step as GuideStep} />
            <Text style={[styles.title, styles.centerText, { color: colors.foreground }]}>{t(guide.title)}</Text>
            <Text style={[styles.blurb, styles.centerText, { color: meter.caption }]}>{t(guide.body)}</Text>
          </ScrollView>
        )}
      </Animated.View>

      {/* The bar. Health carries its own button. */}
      {step === 'save' && (
        <View style={styles.bar}>
          {!platformShown && (
            <Text style={[styles.note, { color: meter.caption }]}>{t('setup.save.googleUnavailable')}</Text>
          )}
          <SignInOptions
            emailMode="create"
            platform={platformShown}
            onSignedIn={({ email, created }) => {
              if (email != null) {
                setProfileEmail(email, 'onboarding');
                track('sign_in_completed', { method: 'email', status: 'signed-in', created });
              }
              settleAccount();
              next();
            }}
            onNoAccount={declined}
            onFailure={(failure) => setDeferReason(failure)}
            preview={emailPreview}
          />
          {/* iPhone: an account stays optional (5.1.1(v)), so the way past it
              is in sight rather than behind closing Apple's sheet. */}
          {!android && <Later label={t('setup.save.later')} onPress={() => declined('cancelled')} />}
          {/* Android only, and only after a failure that was not theirs:
              nobody who paid is held behind a server. Asked again next
              launch. */}
          {android && deferReason != null && (
            <>
              <Text style={[styles.note, { color: meter.caption }]}>{t('setup.save.deferredNote')}</Text>
              <Later
                label={t('setup.save.deferred')}
                onPress={() => {
                  track('setup_account_deferred', { reason: deferReason });
                  deferAccount();
                  next();
                }}
              />
            </>
          )}
        </View>
      )}

      {step === 'widget' && (
        <View style={styles.bar}>
          <Action label={t('setup.widget.add')} onPress={() => void addWidget()} />
          <Later
            label={t('setup.skip')}
            onPress={() => {
              track('widget_add', { result: 'skipped' });
              done();
            }}
          />
        </View>
      )}

      {guide != null && (
        <View style={styles.bar}>
          <Action
            label={step === 'search' ? t('setup.finish') : t('setup.next')}
            onPress={() => {
              if (step === 'search') {
                track('widget_add', { result: 'guided' });
                void verify('finish');
                return;
              }
              next();
            }}
          />
        </View>
      )}

      <WidgetNudgeSheet visible={nudge} onAgain={nudgeAgain} onLater={nudgeLater} />
    </View>
  );
}

function Later({ label, onPress }: { label: string; onPress: () => void }) {
  const scheme = useColorScheme();
  const meter = meterColors[scheme];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      hitSlop={8}
      style={({ pressed }) => [styles.later, pressed && { opacity: 0.6 }]}>
      <Text style={[styles.laterText, { color: meter.caption }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  body: { flex: 1 },
  fill: { flex: 1, gap: 10 },
  copy: { flexGrow: 1, justifyContent: 'center', gap: 14, paddingVertical: 20 },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 20 },
  centerText: { textAlign: 'center' },
  title: fonts.bold(30, -0.8),
  blurb: fonts.regular(19, -0.2),
  meta: fonts.semibold(17),
  list: { gap: 10, paddingBottom: 12 },
  row: { borderRadius: 18, borderCurve: 'continuous', padding: 16, gap: 2, borderWidth: 2 },
  rowTitle: fonts.bold(17, -0.2),
  rowCaption: fonts.medium(14),
  bar: { paddingTop: 12, gap: 4 },
  later: { alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  note: { ...fonts.regular(17), textAlign: 'center', marginBottom: 8 },
  laterText: fonts.semibold(17, -0.2),
});
