import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Keyboard, Linking, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated from 'react-native-reanimated';

import { requestNotificationAccess } from '@/entities/notifications';
import { acknowledgeDoctorCheck } from '@/entities/profile';
import {
  OFFERINGS,
  collectAdIdentifiers,
  fetchShelf,
  purchases,
  recordAcquisitionSource,
} from '@/entities/purchase';
import { register, setPerson, setPersonOnce, track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { useHoldDark } from '@/shared/lib/theme';
import { requestTracking, trackingStatus } from '@/shared/lib/tracking';
import { V3StepTransition, useV3StepMotion } from '@/shared/ui/v3/step-transition';
import { Action, Link, ProgressHeader, sheet } from '../../v3/ui/question';
import { finish } from '../model/finish';
import { answers, back, edit, forward, remaining, start, type Input, type Place, type Step } from '../model/flow';
import { personOf, slots } from '../model/person';
import { progressKey, resume } from '../model/progress';
import { words } from '../model/words';
import { Exercise, moves } from './exercise';
import { Entry, Screen, type Page } from './frame';
import { Calendar, Pain, Schedule } from './inputs';
import { Loader, Permission, Programme, Value } from './programme';
import { Question } from './question';

async function askTracking() {
  const asking = (await trackingStatus()) === 'undetermined';
  const status = await requestTracking();
  if (!asking || (status !== 'granted' && status !== 'denied')) return;
  track('att_answered', { granted: status === 'granted' });
  if (status === 'granted') collectAdIdentifiers();
}

function report(place: Place) {
  const { id: step } = place.trail[place.index];
  const a = answers(place);
  if (step === 'loader' && a.loader && a.loader !== 'skip') {
    const source = a.loader;
    track('onboarding_answered', { flow: 'v4', step, answer: source });
    track('acquisition_source_selected', { source });
    setPersonOnce({ acquisition_source: source });
    recordAcquisitionSource(source);
  }
  if (step === 'came' || step === 'sport' || step === 'run_goal' || step === 'gym_goal' || step === 'job') {
    const answer = a[step];
    if (answer && answer !== 'pain' && answer !== 'flat')
      track('onboarding_answered', { flow: 'v4', step, answer });
  }
}

function viewFor(id: Step) {
  if (id.startsWith('v_')) return Value;
  if (Object.hasOwn(moves, id)) return Exercise;
  if (Object.hasOwn(slots, id)) return Schedule;
  if (id === 'run_date') return Calendar;
  if (id === 'first_pain') return Pain;
  if (id === 'push') return Permission;
  if (id === 'loader') return Loader;
  if (id === 'plan' || id.startsWith('trust_')) return Programme;
  return Question;
}

function Body(props: Omit<Page, 'a' | 'frame' | 'copy'>) {
  const { place, go } = props;
  const t = useT();
  const motion = useV3StepMotion();
  const frame = place.trail[place.index];
  const id = frame.id;
  if (id === 'doctor')
    return (
      <Animated.View style={[sheet.fill, motion]}>
        <Screen
          large
          title={t('programme.doctor.title')}
          text={t('programme.doctor.text')}
          footer={
            <View style={sheet.fill}>
              <Action primary label={t('programme.doctor.ok')} disabled={props.busy} onPress={() => go('ok')} />
              <Link
                label={t('programme.doctor.cleared')}
                disabled={props.busy}
                onPress={() => {
                  acknowledgeDoctorCheck();
                  go('cleared');
                }}
              />
            </View>
          }
        />
      </Animated.View>
    );
  if (id === 'entry') return null;
  const a = answers(place);
  const name = place.trail.find((f) => f.id === 'name')?.who?.trim() ?? '';
  const StepView = viewFor(id);
  return (
    <Animated.View style={[sheet.fill, motion]}>
      <StepView {...props} a={a} frame={frame} copy={words(id, place, t, name)} />
    </Animated.View>
  );
}

export function OnboardingPage() {
  useHoldDark();
  const [saved] = useState(resume);
  const [intro, setIntro] = useState(!saved);
  const [place, setPlace] = useState(saved ?? start);
  const current = useRef(place);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const id = place.trail[place.index].id;
  const [shown, setShown] = useState<string>(id);
  const at = place.index;
  const of = at + remaining(id, answers(place));
  const commit = useCallback((p: Place) => {
    current.current = p;
    kv.set(progressKey, JSON.stringify(p));
    setPlace(p);
  }, []);
  const available = useCallback(() => {
    const p = current.current;
    return !pending.current && p.trail[p.index].id === shown;
  }, [shown]);

  const change = useCallback(
    (input: Input) => {
      if (available()) commit(edit(current.current, input));
    },
    [available, commit],
  );
  const go = useCallback(
    async (value: Input['value'], extra?: Input) => {
      if (!available()) return;
      pending.current = true;
      const given = edit(current.current, { ...extra, value });
      commit(given);
      const to = forward(given);
      Keyboard.dismiss();
      if (value !== 'other_reason') report(given);
      if (id === 'came' || typeof to === 'string') {
        setBusy(true);
        await askTracking().catch(() => undefined);
      }
      if (typeof to === 'string') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        finish(personOf(given));
        return;
      }
      if (id === 'push' && value !== 'no') {
        setBusy(true);
        await requestNotificationAccess('onboarding').catch(() => false);
      }
      setDirection(1);
      commit(to);
      pending.current = false;
      setBusy(false);
    },
    [available, commit, id],
  );
  const previous = useCallback(() => {
    if (current.current.index <= 1 || !available()) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Keyboard.dismiss();
    setDirection(-1);
    commit(back(current.current));
  }, [available, commit]);

  useEffect(() => {
    register({ onboarding_flow: 'v4' });
    setPerson({ onboarding_flow: 'v4' });
    if (saved) track('onboarding_resumed', { step: saved.trail[saved.index].id, index: saved.index, flow: 'v4' });
    else track('onboarding_started', { flow: 'v4' });
    if (purchases.configured) void fetchShelf(OFFERINGS.trial).catch(() => undefined);
  }, [saved]);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!intro) return;
    track('onboarding_step_viewed', { flow: 'v4', step: 'entry', index: 0, act: 0, of: of + 1 });
    const timer = setTimeout(() => setIntro(false), 950);
    return () => clearTimeout(timer);
  }, [intro, of]);
  useEffect(() => {
    if (intro || id !== shown || last.current === id) return;
    last.current = id;
    track('onboarding_step_viewed', {
      flow: 'v4',
      step: id,
      index: at,
      of: of + 1,
      act: id.startsWith('try_') ? 2 : id.startsWith('t_') ? 3 : 1,
    });
  }, [intro, shown, id, at, of]);
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (current.current.index === 1) return false;
      previous();
      return true;
    });
    return () => handler.remove();
  }, [previous]);
  useEffect(() => {
    if (!__DEV__) return;
    const { preview } = require('../model/dev') as typeof import('../model/dev');
    const open = (url: string | null | undefined) => {
      if (pending.current || !url) return;
      if (new URLSearchParams(url.split('?')[1] ?? '').get('onboardingStep') === 'entry') {
        setIntro(true);
        setShown('came');
        commit(start());
        return;
      }
      const p = preview(url);
      if (p) {
        setIntro(false);
        setShown(p.trail[p.index].id);
        commit(p);
      }
    };
    void Linking.getInitialURL()
      .then(open)
      .catch(() => undefined);
    const sub = Linking.addEventListener('url', ({ url }) => open(url));
    return () => sub.remove();
  }, [commit]);
  if (intro) return <Entry onPress={() => setIntro(false)} />;
  return (
    <KeyboardAvoidingView behavior="padding" style={sheet.screen}>
      <Stack.Screen options={{ statusBarStyle: 'light' }} />
      <StatusBar style="light" />
      <V3StepTransition stepKey={id} direction={direction} onShown={setShown}>
        <Body key={id} place={place} busy={busy} change={change} go={go} />
      </V3StepTransition>
      <ProgressHeader
        at={at}
        of={of}
        back={previous}
        disabled={busy || id !== shown || at === 1}
      />
    </KeyboardAvoidingView>
  );
}
