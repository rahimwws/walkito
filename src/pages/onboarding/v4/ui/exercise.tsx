import Add01Icon from '@hugeicons/core-free-icons/Add01Icon';
import MinusSignIcon from '@hugeicons/core-free-icons/MinusSignIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { v3MaxScale } from '@/shared/config';
import { makeCue, playCue } from '@/shared/lib/cue-audio';
import { useT } from '@/shared/lib/i18n';
import { soundPrefs } from '@/shared/lib/sound';
import { ExerciseGuide, guideFor } from '@/shared/ui/exercise-guide';
import { moveAt, TOTAL_MS } from '../../v3/model/hold-sequence';
import { Action, AnswerRow, Link, aqua, sheet } from '../../v3/ui/question';
import { label } from '../model/words';
import { Art, Screen, s, type Page } from './frame';

export const moves = {
  try_stretch: 'fascia_stretch',
  try_raises: 'retest_calf_raise',
  try_seated: 'heel_raise_seated',
  try_shoes: 'heel_raise_double',
  try_toe: 'big_toe_lift',
};

function Count({ frame, change, go }: Page) {
  const t = useT();
  const focused = useIsFocused();
  const [digits, setDigits] = useState(String(frame.raises ?? 10));
  const count = Number(digits);
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);
  function stop() {
    if (repeat.current != null) clearInterval(repeat.current);
    repeat.current = null;
  }
  useEffect(() => {
    if (!focused) return;
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stop();
    });
    return () => {
      stop();
      listener.remove();
    };
  }, [focused]);
  const save = (value: string) => {
    setDigits(value);
    change({ raises: value ? Number(value) : undefined });
  };
  const adjust = (delta: number, hold = false) => {
    stop();
    let n = count;
    const tick = () => {
      const next = Math.max(0, Math.min(999, n + delta));
      if (next === n) return stop();
      n = next;
      void Haptics.selectionAsync();
      save(String(n));
    };
    if (hold) repeat.current = setInterval(tick, 105);
    tick();
  };
  return (
    <Screen
      title={t('start.count')}
      footer={
        <Action
          label={t('start.name.typed')}
          disabled={!digits}
          onPress={() => go(count < 10 ? 'few' : count <= 20 ? 'mid' : 'many', { raises: count })}
        />
      }
    >
      <View style={e.counter}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('start.less')}
          style={e.adjust}
          onPress={() => adjust(-1)}
          onLongPress={() => adjust(-1, true)}
          onPressOut={stop}
        >
          <HugeiconsIcon icon={MinusSignIcon} size={26} color={aqua} />
        </Pressable>
        <TextInput maxFontSizeMultiplier={v3MaxScale.display}
          style={[s.big, sheet.fill, { minWidth: 0 }]}
          accessibilityLabel={t('start.count')}
          keyboardType="number-pad"
          maxLength={3}
          value={digits}
          selectTextOnFocus
          onChangeText={(v) => save(v.replace(/\D/g, ''))}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('start.more')}
          style={e.adjust}
          onPress={() => adjust(1)}
          onLongPress={() => adjust(1, true)}
          onPressOut={stop}
        >
          <HugeiconsIcon icon={Add01Icon} size={26} color={aqua} />
        </Pressable>
      </View>
    </Screen>
  );
}

export function Exercise(page: Page) {
  const { frame, copy, go, place } = page;
  const t = useT();
  const { width, height } = useWindowDimensions();
  const id = frame.id as keyof typeof moves;
  const key = moves[id];
  const guide = guideFor(key);
  const toe = id === 'try_toe';
  const stretch = id === 'try_stretch';
  const counting = id === 'try_raises';
  const [phase, setPhase] = useState<'ready' | 'active' | 'paused' | 'count'>('ready');
  const [seconds, setSeconds] = useState(0);
  const elapsed = useRef(0);
  const clock = useSharedValue(0);
  const focused = useIsFocused();
  const ready = phase === 'ready';
  const running = phase === 'active' && focused;
  const hold = moveAt(seconds * 1000);
  const cue = stretch
    ? hold.phase === 'hold'
      ? t('start.hold', { index: hold.n })
      : t('start.rest')
    : counting
      ? undefined
      : t('start.reps', { index: Math.min(10, 1 + Math.floor(seconds / 4)) });
  const last = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!running || last.current === cue) return;
    last.current = cue;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (cue) AccessibilityInfo.announceForAccessibility(cue);
  }, [cue, running]);

  useEffect(() => {
    if (!running) return;
    const sound = soundPrefs().tempo ? makeCue(require('@assets/sounds/count-tick.wav'), 0.8) : null;
    const start = performance.now() - elapsed.current;
    const timer = setInterval(() => {
      const ms = performance.now() - start;
      const before = Math.floor(elapsed.current / 1000);
      const now = Math.floor(ms / 1000);
      elapsed.current = ms;
      clock.value = ms;
      if (before === now) return;
      if (!counting && ms >= TOTAL_MS) {
        clearInterval(timer);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        go('done');
        return;
      }
      if (
        stretch
          ? moveAt(ms).secondsLeft <= 3 || moveAt(ms).phase !== moveAt(before * 1000).phase
          : now % (counting ? 2 : 4) === 0
      )
        void playCue(sound);
      setSeconds(now);
    }, 100);
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setPhase('paused');
    });
    return () => {
      listener.remove();
      clearInterval(timer);
      sound?.release();
    };
  }, [clock, counting, go, running, stretch]);
  if (phase === 'count') return <Count {...page} />;
  const w = width - 32;
  const h = Math.min(w * 0.75, height * (toe ? 0.27 : 0.33));
  const art = (
    <View style={e.art}>
      {guide ? (
        <ExerciseGuide
          id={key}
          guide={guide}
          width={w}
          height={h}
          playing={ready || running}
          side={place.trail.find((f) => f.id === 'where')?.side}
          clock={
            ready
              ? undefined
              : {
                  progress: clock,
                  seconds: 0.001,
                  tickMs: 100,
                  pace: stretch ? { hold: 10, period: 15, skipOpening: true } : { period: counting ? 2 : 4 },
                }
          }
        />
      ) : (
        <Art scene={key} />
      )}
    </View>
  );
  const hurt = <Link label={t('start.hurt')} onPress={() => go('hurt', { raises: undefined })} />;
  if (toe)
    return (
      <Screen title={copy.title} text={copy.text} leading={art}>
        <View style={s.list}>
          {(['yes', 'little', 'no'] as const).map((value) => (
            <AnswerRow
              key={value}
              label={label(t, id, value)}
              selected={frame.value === value}
              onPress={() => go(value)}
              compact
            />
          ))}
        </View>
        {hurt}
      </Screen>
    );
  if (ready)
    return (
      <Screen
        title={copy.title}
        text={copy.text}
        leading={art}
        footer={
          <>
            <Link
              label={counting ? t('start.later') : t('start.try_stretch.skip')}
              onPress={() => go('skip', { raises: undefined })}
            />
            <Action label={copy.button} onPress={() => setPhase('active')} />
          </>
        }
      />
    );
  const time = stretch ? hold.secondsLeft : counting ? seconds : 40 - seconds;
  return (
    <Screen
      leading={art}
      footer={
        <>
          {hurt}
          <Action label={t('start.name.typed')} onPress={() => (counting ? setPhase('count') : go('done'))} />
        </>
      }
    >
      {cue && <Text maxFontSizeMultiplier={v3MaxScale.title} style={s.bold}>{cue}</Text>}
      <View style={[s.row, { justifyContent: 'space-between', flexWrap: 'wrap' }]}>
        <Text maxFontSizeMultiplier={v3MaxScale.display}
          style={s.big}
        >{`${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`}</Text>
        <Action
          label={t(running ? 'start.pause' : 'start.resume')}
          onPress={() => setPhase(running ? 'paused' : 'active')}
        />
      </View>
      <Text maxFontSizeMultiplier={v3MaxScale.body} style={sheet.hint}>{copy.text}</Text>
    </Screen>
  );
}

const e = StyleSheet.create({
  art: { borderRadius: 20, overflow: 'hidden', marginBottom: 20 },
  counter: { marginTop: 64, flexDirection: 'row', alignItems: 'center' },
  adjust: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#302B40',
  },
});
