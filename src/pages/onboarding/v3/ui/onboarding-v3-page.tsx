import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, Linking } from 'react-native';

import { OFFERINGS, collectAdIdentifiers, fetchShelf, purchases, recordAcquisitionSource } from '@/entities/purchase';
import { setPersonOnce, track, type AcquisitionSource } from '@/shared/lib/analytics';
import { StatusBar } from 'expo-status-bar';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';
import { useHoldDark } from '@/shared/lib/theme';
import { decideOnboardingArm } from '@/shared/lib/onboarding-arm';
import { requestTracking, trackingStatus } from '@/shared/lib/tracking';
import { V3StepTransition, useV3StepMotion } from '@/shared/ui/v3/step-transition';

import { loadProgress } from '../../model/progress';
import { parseDevLink } from '../model/dev-link';
import { finishOnboardingV3 } from '../model/finish';
import { answered, listOf, progressOf, stepAfter } from '../model/flow';
import { FULL_INTAKE as V3_STEPS, resumeFullIntake } from '../model/full-intake';
import { INTAKE_SEED, intakeAnswer } from '../model/intake-screens';
import { loadV3Progress, saveV3Progress } from '../model/progress';
import {
  V3_ANSWERS_TRACKED,
  V3_CHAPTERS,
  type V3Answer,
  type V3Answers,
  type V3Step,
  type V3TrackedAnswer,
} from '../model/steps';
import { ProgressHeader, sheet } from './question';
import type { V3StepProps } from './step-props';
import { V3_STEP_VIEWS } from './registry';

/**
 * App Tracking Transparency, asked once: the system sheet alone, with
 * nothing of ours in front of it and nothing offered for the answer, exactly
 * as the classic flow asks it (see `askTracking` there for why it is asked
 * on the first tap and not before the price). AppsFlyer does not start until
 * it is answered; allowed, RevenueCat gets the IDFA too.
 */
async function askTracking(): Promise<void> {
  const asking = (await trackingStatus()) === 'undetermined';
  const status = await requestTracking();
  if (!asking || (status !== 'granted' && status !== 'denied')) return;
  track('att_answered', { granted: status === 'granted' });
  if (status === 'granted') collectAdIdentifiers();
}

/** The few answers worth a chart, as the classic flow reports them. Pain,
 * the safety answers and how long it has hurt never leave the phone. */
function reportAnswer(step: V3Step, answers: V3Answers): void {
  if (!V3_ANSWERS_TRACKED.includes(step.key as V3TrackedAnswer)) return;
  const value = listOf(answers[step.key])[0];
  if (value == null) return;
  track('onboarding_answered', { step: step.key as V3TrackedAnswer, answer: value });
  if (step.key === 'source') {
    const source = value as AcquisitionSource;
    track('acquisition_source_selected', { source });
    setPersonOnce({ acquisition_source: source });
    recordAcquisitionSource(source);
  }
}

/**
 * The v3 onboarding: the engine that runs the step table.
 *
 * One surface whose body changes. The header (back, progress) holds still,
 * the step's body slides, and the step's own bottom action area changes with
 * it. Everything a step must not have to think about happens here, once, for
 * every step:
 *
 * - **Moving.** Forward and back over the steps that do not apply
 *   (`skipWhen`), a second tap inside a move ignored, Android's back button.
 * - **Progress.** The place among the steps this person will see, so the bar
 *   is full on the last screen.
 * - **Keeping the place.** The step and the answers after every change, under
 *   v3's own key; a return lands on the question it was left on.
 * - **Analytics.** `onboarding_started { flow: 'v3' }`,
 *   `onboarding_step_viewed { step, index, act }` once per screen shown,
 *   `onboarding_answered` for `role`, `runner` and `source` only, and
 *   `onboarding_completed` at the end (`finishOnboardingV3`). Never an answer
 *   about a body.
 * - **Tracking permission.** Asked on the way out of the welcome, and the
 *   flow moves on once it is answered, whatever the answer.
 * - **The end.** `finishOnboardingV3`, which starts the plan and flips the
 *   root's guard: the paywall takes this screen's place.
 *
 *
 * Development: `walkito.dev://?onboardingStep=<key>&answers=…` jumps to a
 * step with answers given first (`model/dev-link`), and
 * `globalThis.__onboardingV3` does the same from the JS console.
 */
export function OnboardingV3Page() {
  useHoldDark();

  /** Where a return to the flow lands. Read once, as the screen mounts. */
  const [resumed] = useState(() => {
    const saved = loadV3Progress();
    if (saved) return resumeFullIntake(saved);
    const legacy = loadProgress();
    return legacy ? resumeFullIntake({ step: 'pain', answers: legacy.answers }) : null;
  });
  const [index, setIndex] = useState(resumed?.index ?? 0);
  const [answers, setAnswers] = useState<V3Answers>(() => resumed?.answers ?? INTAKE_SEED);
  const [direction, setDirection] = useState<1 | -1>(1);
  /** The end is under way: the last button shows it. */
  const [busy, setBusy] = useState(false);
  /** The step on screen, which trails the step asked for by the exit. */
  const [shownKey, setShownKey] = useState<string>(V3_STEPS[index].key);

  // The same, ahead of the render that shows them: two taps in one frame, or
  // a tap and then the button, each build on the one before.
  const indexRef = useRef(index);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const shownRef = useRef(shownKey);
  /** Set from the welcome's tap until the tracking sheet is answered, and
   * from the last tap for good: nothing moves the flow meanwhile. */
  const leaving = useRef(false);

  const step = V3_STEPS[index];

  const go = useCallback((to: number, forward: boolean) => {
    if (V3_STEPS[to].key !== 'name') Keyboard.dismiss();
    indexRef.current = to;
    setDirection(forward ? 1 : -1);
    setIndex(to);
  }, []);

  const onShown = useCallback((key: string) => {
    shownRef.current = key;
    setShownKey(key);
  }, []);

  const setAnswer = useCallback((value: V3Answer, key?: string) => {
    if (key !== 'notifyAsked' && (leaving.current || shownRef.current !== V3_STEPS[indexRef.current].key)) return;
    const next = intakeAnswer(answersRef.current, key ?? V3_STEPS[indexRef.current].key, value);
    answersRef.current = next;
    setAnswers(next);
  }, []);

  const next = useCallback(
    (patch?: V3Answers) => {
      const at = indexRef.current;
      const current = V3_STEPS[at];
      // A tap on a step that is already on its way out is not for the next one.
      if (leaving.current || shownRef.current !== current.key) return;
      let given = answersRef.current;
      if (patch != null) {
        for (const [key, value] of Object.entries(patch)) given = intakeAnswer(given, key, value);
        answersRef.current = given;
        setAnswers(given);
      }
      if (!answered(current, given)) return;

      const to = stepAfter(V3_STEPS, at, true, given);
      const move = () => {
        reportAnswer(current, given);
        if (to != null) go(to, true);
      };

      // The tracking question, on the way out of the welcome.
      if (current.key === 'welcome') {
        leaving.current = true;
        void askTracking().finally(() => {
          leaving.current = false;
          move();
        });
        return;
      }
      // The end. Once: a second tap would start the plan twice. Tracking is
      // asked for again only for an install that got past the welcome
      // without being asked (a link straight to a later step).
      if (to == null) {
        leaving.current = true;
        setBusy(true);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        reportAnswer(current, given);
        void askTracking().finally(() => finishOnboardingV3(given));
        return;
      }
      // That she answered, never the time itself.
      if (current.key === 'wake') track('wake_time_set');
      if (current.key === 'hands-on') track('onboarding_hands_on', { accepted: listOf(given['hands-on'])[0] !== 'later' });
      move();
    },
    [go],
  );

  const back = useCallback(() => {
    if (leaving.current || shownRef.current !== V3_STEPS[indexRef.current].key || V3_STEPS[indexRef.current].noBack) return;
    const given = answersRef.current;
    let to = stepAfter(V3_STEPS, indexRef.current, false, given);
    // A screen that moves on by itself is not somewhere to go back to.
    while (to != null && V3_STEPS[to].noBack === true) to = stepAfter(V3_STEPS, to, false, given);
    if (to == null) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    go(to, false);
  }, [go]);

  // One event per screen shown, keyed by the step's stable key.
  const started = useRef(false);
  useEffect(() => {
    decideOnboardingArm({ fullIntake: true });
  }, []);

  useEffect(() => {
    if (shownKey !== step.key) return;
    if (index === 0 && !started.current) {
      started.current = true;
      track('onboarding_started', { flow: 'v3' });
      // Ask the store early, so the paywall's prices are known the moment it
      // arrives instead of after a wait.
      if (purchases.configured) void fetchShelf(OFFERINGS.trial).catch(() => undefined);
    }
    const place = progressOf(V3_STEPS, index, answersRef.current);
    track('onboarding_step_viewed', { step: step.key, index: place.at - 1, act: V3_CHAPTERS.indexOf(step.chapter), kind: step.kind, of: place.of });
    // `step` follows `index`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, shownKey]);

  // A return to the flow, not a second start.
  useEffect(() => {
    if (resumed != null) track('onboarding_resumed', { step: V3_STEPS[resumed.index].key, index: resumed.index });
    // Once, as the screen mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The notification ask is stepped over for somebody the system has already
  // been asked (the answers carry it, so the skip rule stays pure).
  useEffect(() => {
    let live = true;
    void Notifications.getPermissionsAsync()
      .then(({ status }) => live && status !== 'undetermined' && setAnswer('yes', 'notifyAsked'))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [setAnswer]);

  // Kept as it is answered, so leaving is never starting over.
  useEffect(() => {
    if (index === 0) return;
    saveV3Progress({ step: step.key, answers });
  }, [index, step.key, answers]);

  // Android's back button is the header's.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (indexRef.current === 0) return false;
      back();
      return true;
    });
    return () => subscription.remove();
  }, [back]);

  // Development: jump to a step, with answers given first.
  useEffect(() => {
    if (!__DEV__) return undefined;
    const jump = (key: string) => {
      const at = V3_STEPS.findIndex((candidate) => candidate.key === key);
      if (at >= 0 && at !== indexRef.current) go(at, at > indexRef.current);
    };
    (globalThis as { __onboardingV3?: unknown }).__onboardingV3 = {
      go: jump,
      answer: (key: string, value: V3Answer) => setAnswer(value, key),
      answers: () => answersRef.current,
    };
    const onUrl = (url: string | null | undefined) => {
      const link = parseDevLink(url);
      if (link.answers != null) {
        const given = { ...answersRef.current, ...link.answers };
        answersRef.current = given;
        setAnswers(given);
      }
      if (link.step != null) jump(link.step);
    };
    void Linking.getInitialURL()
      .then(onUrl)
      .catch(() => undefined);
    const subscription = Linking.addEventListener('url', ({ url }) => onUrl(url));
    return () => subscription.remove();
  }, [go, setAnswer]);

  const progress = progressOf(V3_STEPS, index, answers);
  const light = ['welcome', 'hands-on', 'notify'].includes(shownKey);
  return (
    <KeyboardAvoidingView behavior="padding" style={sheet.screen}>
      <Stack.Screen options={{ statusBarStyle: light ? 'dark' : 'light' }} />
      <StatusBar style={light ? 'dark' : 'light'} />
      <V3StepTransition stepKey={step.key} direction={direction} onShown={onShown}>
        <StepView
          key={step.key}
          step={step}
          answers={answers}
          answer={answers[step.key]}
          setAnswer={setAnswer}
          next={next}
          back={back}
          canContinue={answered(step, answers)}
          busy={busy}
          isLast={stepAfter(V3_STEPS, index, true, answers) == null}
          position={{ at: progress.at, of: progress.of }}
        />
      </V3StepTransition>
      {!['welcome', 'first-move', 'building'].includes(shownKey) && (shownKey !== 'reward' || direction < 0) && (
        <ProgressHeader light={light} at={Math.max(1, progress.at - 1)} of={progress.of - 1} back={back}
          trailing={shownKey === 'pain' ? () => next({ pain: ['none'] }) : shownKey === 'name' ? () => next({ name: '' }) : undefined}
          skipName={shownKey === 'name'}
          disabled={busy || step.noBack === true || shownKey !== step.key} />
      )}
    </KeyboardAvoidingView>
  );
}

function StepView(props: V3StepProps) {
  const View = V3_STEP_VIEWS[props.step.key];
  const motion = useV3StepMotion();
  return <Animated.View style={[sheet.fill, props.step.key !== 'building' && motion]}><View {...props} /></Animated.View>;
}
