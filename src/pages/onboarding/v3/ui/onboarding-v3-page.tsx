import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, Linking, StyleSheet } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';

import { OFFERINGS, collectAdIdentifiers, fetchShelf, purchases, recordAcquisitionSource } from '@/entities/purchase';
import { setPersonOnce, track, type AcquisitionSource } from '@/shared/lib/analytics';
import { colors } from '@/shared/config';
import { useHoldLight } from '@/shared/lib/theme';
import { requestTracking, trackingStatus } from '@/shared/lib/tracking';
import { V3StepTransition, useV3StepMotion } from '@/shared/ui/v3/step-transition';

import { parseDevLink } from '../model/dev-link';
import { finishOnboardingV3 } from '../model/finish';
import { listOf, progressOf, stepAfter } from '../model/flow';
import {
  INTAKE_SCREENS as screens,
  INTAKE_SEED,
  intakeAnswer,
  resumeAnswers,
  resumeScreen,
  screenAnswered,
  screenIndex,
  screenQuestions,
} from '../model/intake-screens';
import { panelsFor, type Panel } from '../model/panels';
import { loadV3Progress, saveV3Progress } from '../model/progress';
import { V3_ANSWERS_TRACKED, V3_CHAPTERS, type V3Answer, type V3Answers, type V3Step, type V3TrackedAnswer } from '../model/steps';
import type { V3StepProps } from './step-props';
import { V3_STEP_VIEWS } from './registry';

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
 * - **The end.** `finishOnboardingV3`, which starts the plan and flips the
 *   root's guard: the paywall takes this screen's place.
 *
 * Light only, whatever the phone is set to (`useHoldLight`).
 *
 * Development: `walkito.dev://?onboardingStep=<key>&answers=…` jumps to a
 * step with answers given first (`model/dev-link`), and
 * `globalThis.__onboardingV3` does the same from the JS console.
 */
export function OnboardingV3Page() {
  useHoldLight();

  /** Where a return to the flow lands. Read once, as the screen mounts. */
  const [resumed] = useState(() => {
    const saved = loadV3Progress();
    if (saved == null) return null;
    const given = resumeAnswers(saved.step, saved.answers);
    const index = resumeScreen(saved.step, given);
    return index == null ? null : { index, answers: given, panel: saved.panel };
  });
  const [index, setIndex] = useState(resumed?.index ?? 0);
  const [answers, setAnswers] = useState<V3Answers>(() => resumed?.answers ?? INTAKE_SEED);
  const [panel, setPanel] = useState<Panel>(() => {
    const panels = panelsFor(screens[index].key, answers);
    return panels.find((key) => key === resumed?.panel) ?? panels[0];
  });
  const panelRef = useRef(panel);
  const [startSample, setStartSample] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  /** The end is under way: the last button shows it. */
  const [busy, setBusy] = useState(false);
  /** The step on screen, which trails the step asked for by the exit. */
  const [shownKey, setShownKey] = useState<string>(panel);

  // The same, ahead of the render that shows them: two taps in one frame, or
  // a tap and then the button, each build on the one before.
  const indexRef = useRef(index);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const shownRef = useRef(shownKey);
  const leaving = useRef(false);

  const step = screens[index];

  const go = useCallback((to: number, forward: boolean, target?: string) => {
    const panels = panelsFor(screens[to].key, answersRef.current);
    const nextPanel = panels.find((key) => key === target) ?? panels[forward ? 0 : panels.length - 1];
    panelRef.current = nextPanel;
    setPanel(nextPanel);
    setStartSample(forward && nextPanel === 'first-move');
    if (screens[to].key !== 'name') Keyboard.dismiss();
    indexRef.current = to;
    setDirection(forward ? 1 : -1);
    setIndex(to);
  }, []);

  const onShown = useCallback((key: string) => {
    shownRef.current = key;
    setShownKey(key);
  }, []);

  const setAnswer = useCallback((value: V3Answer, key?: string) => {
    if (leaving.current || shownRef.current !== panelRef.current) return;
    const next = intakeAnswer(answersRef.current, key ?? screens[indexRef.current].key, value);
    answersRef.current = next;
    setAnswers(next);
  }, []);

  const next = useCallback(
    (patch?: V3Answers) => {
      const at = indexRef.current;
      const current = screens[at];
      // A tap on a step that is already on its way out is not for the next one.
      if (leaving.current || shownRef.current !== panelRef.current) return;
      let given = answersRef.current;
      if (patch != null) {
        for (const [key, value] of Object.entries(patch)) given = intakeAnswer(given, key, value);
        answersRef.current = given;
        setAnswers(given);
      }
      const panels = panelsFor(current.key, given);
      const following = panels[panels.indexOf(panelRef.current) + 1];
      if (following && !(panelRef.current === 'toe' && patch?.bunion != null)) {
        go(at, true, following);
        return;
      }
      if (!screenAnswered(at, given)) return;
      for (const question of screenQuestions(at, given)) reportAnswer(question, given);
      const to = stepAfter(screens, at, true, given);
      if (to == null) {
        leaving.current = true;
        setBusy(true);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        void askTracking()
          .catch(() => undefined)
          .then(() => finishOnboardingV3(given));
        return;
      }
      // That she answered, never the time itself.
      if (current.key === 'wake') track('wake_time_set');
      if (current.key === 'hands-on') track('onboarding_hands_on', { accepted: listOf(given['hands-on'])[0] !== 'later' });
      go(to, true);
    },
    [go],
  );

  const back = useCallback(() => {
    if (leaving.current) return;
    const given = answersRef.current;
    const at = indexRef.current;
    const panels = panelsFor(screens[at].key, given);
    const previous = panels[panels.indexOf(panelRef.current) - 1];
    if (previous) {
      go(at, false, previous);
      return;
    }
    let to = stepAfter(screens, indexRef.current, false, given);
    // A screen that moves on by itself is not somewhere to go back to.
    while (to != null && screens[to].noBack === true) to = stepAfter(screens, to, false, given);
    if (to == null) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    go(to, false);
  }, [go]);

  const started = useRef(false);
  const viewed = useRef({ index: -1, keys: new Set<string>() });
  useEffect(() => {
    if (shownKey !== panel) return;
    if (index === 0 && !started.current) {
      started.current = true;
      track('onboarding_started', { flow: 'v3' });
      // Ask the store early, so the paywall's prices are known the moment it
      // arrives instead of after a wait.
      if (purchases.configured) void fetchShelf(OFFERINGS.trial).catch(() => undefined);
    }
    if (viewed.current.index !== index) viewed.current = { index, keys: new Set() };
    const place = progressOf(screens, index, answers);
    for (const question of screenQuestions(index, answers)) {
      if (viewed.current.keys.has(question.key)) continue;
      viewed.current.keys.add(question.key);
      track('onboarding_step_viewed', {
        step: question.key,
        index: place.at - 1,
        act: V3_CHAPTERS.indexOf(question.chapter),
        kind: question.kind,
        of: place.of,
        layout: 'grouped',
      });
    }
  }, [index, panel, shownKey, answers]);

  // A return to the flow, not a second start.
  useEffect(() => {
    if (resumed != null) track('onboarding_resumed', { step: screens[resumed.index].key, index: resumed.index });
    // Once, as the screen mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Kept as it is answered, so leaving is never starting over.
  useEffect(() => {
    if (index === 0) return;
    saveV3Progress({ step: step.key, panel, answers });
  }, [index, step.key, panel, answers]);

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
      const at = screenIndex(key === 'planMinutes' ? 'planDays' : key);
      if (at >= 0) go(at, true, key);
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

  const progress = progressOf(screens, index, answers);
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <StatusBar style="dark" />
      <V3StepTransition stepKey={panel} direction={direction} onShown={onShown}>
        <PanelView
          key={panel}
          panel={panel}
          startSample={startSample}
          step={step}
          answers={answers}
          answer={answers[panel]}
          setAnswer={setAnswer}
          next={next}
          back={back}
          canContinue={screenAnswered(index, answers)}
          busy={busy}
          isLast={stepAfter(screens, index, true, answers) == null}
          position={{ at: progress.at, of: progress.of }}
        />
      </V3StepTransition>
    </KeyboardAvoidingView>
  );
}

function PanelView(props: V3StepProps) {
  const motion = useV3StepMotion();
  const StepView = V3_STEP_VIEWS[props.panel];
  return (
    <Animated.View style={[styles.screen, motion]}>
      <StepView {...props} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
});
