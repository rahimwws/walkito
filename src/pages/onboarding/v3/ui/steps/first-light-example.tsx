import PauseIcon from '@hugeicons/core-free-icons/PauseIcon';
import PlayIcon from '@hugeicons/core-free-icons/PlayIcon';
import RefreshIcon from '@hugeicons/core-free-icons/RefreshIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation, Easing, FadeInDown, useDerivedValue, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { LegZone } from '@/entities/leg-zone';
import { reliefIdsFor } from '@/entities/leg-zone/relief';
import { CHROME_MAX_FONT_SCALE, fonts, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { PilotArt } from '@/features/technique';

type Props = {
  zone: LegZone | null;
  moved: boolean;
  ball: boolean;
  toe: string | null;
  multiple?: boolean;
  active?: boolean;
};

const moves = {
  fascia_stretch: ['exercises.fasciaStretch.title', 'v3.move.stepAny', 'exercises.fasciaStretch.step2', 'exampleLight.stretch.finish'],
  short_foot_seated: ['exampleLight.arch.title', 'exampleLight.arch.setup', 'exampleLight.arch.move', 'exampleLight.arch.finish'],
  big_toe_lift: ['exercises.bigToeLift.title', 'exampleLight.toe.setup', 'exampleLight.toe.move', 'exampleLight.toe.finish'],
  ankle_rocks: ['exercises.ankleRocks.title', 'exampleLight.ankle.setup', 'exampleLight.ankle.move', 'exampleLight.ankle.finish'],
  calf_stretch_bent: ['exampleLight.bent.title', 'exampleLight.bent.setup', 'exampleLight.bent.move', 'exampleLight.bent.finish'],
  calf_stretch_straight: ['exercises.calfStretchStraight.title', 'exampleLight.calf.setup', 'exercises.calfStretchStraight.step2', 'exampleLight.calf.finish'],
  foot_roll: ['exercises.footRoll.title', 'exampleLight.roll.setup', 'exampleLight.roll.move', 'exercises.footRoll.step3'],
} as const;

type Move = keyof typeof moves;
const phases = ['exampleLight.setup', 'exampleLight.move', 'exampleLight.finish'] as const;
const rise = (ms: number) => FadeInDown.duration(ms).easing(Easing.bezier(0.23, 1, 0.32, 1))
  .withInitialValues({ opacity: 0, transform: [{ translateY: 14 }] });
const enter = rise(360);
const cueEnter = rise(230);

function movement({ zone, moved, ball, toe }: Props): Move {
  if (!zone || ((zone === 'ball' || zone === 'toes') && toe === 'no')) return 'short_foot_seated';
  if (zone === 'heel' && moved) return ball ? 'foot_roll' : 'short_foot_seated';
  return reliefIdsFor([zone]).find((id): id is Move => Object.hasOwn(moves, id) && id !== 'foot_roll')
    ?? 'short_foot_seated';
}

export function Example(props: Props) {
  const id = movement(props);
  return <Demo key={`${props.zone}:${id}`} id={id} multiple={props.multiple} active={props.active} />;
}

function Demo({ id, multiple, active = true }: Pick<Props, 'multiple' | 'active'> & { id: Move }) {
  const t = useT();
  const focused = useIsFocused();
  const { width } = useWindowDimensions();
  const height = Math.min(multiple ? 207 : 227, (width - 48) * 0.75);
  const steps = stepsFor(id) ?? [];
  const [title, ...cues] = moves[id];
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const initialReduced = useReducedMotion();
  const [reduced, setReduced] = useState(initialReduced);
  const rolling = id === 'foot_roll' && !reduced;
  const roll = useSharedValue(0);
  const progress = useDerivedValue(() => Math.max(0, Math.min(1, roll.get() - (phase === 2 ? 1 : 0))));
  const last = phase === 2;

  useEffect(() => {
    const state = AppState.addEventListener('change', (value) => {
      if (value !== 'active') setPlaying(false);
    });
    let current = true;
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => {
      current = false;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (current) setReduced(value);
    }).catch(() => {});
    return () => { current = false; state.remove(); motion.remove(); };
  }, []);

  useEffect(() => {
    if (id === 'foot_roll' && !rolling) roll.set(phase);
    if (!playing) return;
    if (!active || !focused || AppState.currentState !== 'active') {
      setPlaying(false);
      return;
    }
    if (rolling && phase > 0) {
      roll.set(withTiming(phase, { duration: 840, easing: Easing.linear }));
    }
    const timer = setTimeout(() => {
      if (phase === 2) setPlaying(false);
      else setPhase(phase + 1);
    }, phase === 0 ? 540 : 970);
    return () => { clearTimeout(timer); cancelAnimation(roll); };
  }, [id, active, focused, phase, playing, roll, rolling]);

  const seek = (next: number) => {
    setPlaying(false);
    roll.set(next);
    setPhase(next);
  };
  const toggle = () => {
    if (!playing && last) seek(0);
    setPlaying(!playing);
  };
  const scrubbed = useSharedValue(-1);
  const scrub = Gesture.Pan().activeOffsetX([-5, 5]).failOffsetY([-8, 8]).maxPointers(1)
    .onUpdate(({ x }) => {
      const next = Math.max(0, Math.min(2, Math.floor(x * 3 / (width - 48))));
      if (next !== scrubbed.get()) {
        scrubbed.set(next);
        scheduleOnRN(seek, next);
      }
    })
    .onFinalize(() => { scrubbed.set(-1); });

  return (
    <Animated.View {...REPLAY_MASK} entering={reduced ? undefined : enter}>
      <View style={s.header}>
        <Text style={s.title}>{t(title)}</Text>
        <Text style={[s.detail, s.equipment]}>
          {t(id === 'foot_roll' ? 'onboarding.equipment.ball' : 'player.detail.chipNoEquipment')}
        </Text>
      </View>
      <View style={[s.stage, { height }]}>
        {steps.map(({ image, cueKey }, i) => image && (!rolling || i === 0) ? (
          <Animated.Image key={cueKey} source={image} resizeMode="contain" accessible={false} style={[s.picture, {
            opacity: i === phase ? 1 : 0, transitionProperty: 'opacity', transitionDuration: reduced ? 0 : 180,
          }]} />
        ) : null)}
        {rolling && (
          <Animated.View style={{ opacity: phase === 0 ? 0 : 1, transitionProperty: 'opacity', transitionDuration: 220 }}>
            <PilotArt id="foot_roll" target={null} steps={steps} width={height * 0.96 * 4 / 3}
              phase={last ? 'return' : 'outbound'} progress={progress}>
              <Image style={s.picture} source={steps[phase]?.image ?? undefined} resizeMode="contain" accessible={false} />
            </PilotArt>
          </Animated.View>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel={t('exampleLight.next')}
          accessibilityValue={{ text: t('exercises.stepLabel', { n: phase + 1, total: 3 }) }}
          style={s.stepThrough} onPress={() => seek((phase + 1) % 3)}>
          <View style={s.count}>
            <Text maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE} style={s.countText}>
              {t('exampleLight.count', { n: phase + 1 })}
            </Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" hitSlop={2} onPress={toggle}
          style={({ pressed }) => [s.control, pressed && s.pressed]}>
          <HugeiconsIcon icon={playing ? PauseIcon : last ? RefreshIcon : PlayIcon} size={18} color="#FFFFFF" />
          <Text maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE} style={s.controlText}>
            {t(playing ? 'player.cta.pause' : last ? 'player.coach.replayShort' : 'exampleLight.show')}
          </Text>
        </Pressable>
      </View>
      <GestureDetector gesture={scrub}>
        <View style={s.track}>
          {phases.map((label, i) => (
            <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: i === phase }}
              accessibilityLabel={t(label)} hitSlop={2} style={s.phase} onPress={() => seek(i)}>
              <Animated.View style={[s.bar, { backgroundColor: i === phase ? '#8DF2DD' : '#464A4A',
                transitionProperty: 'backgroundColor', transitionDuration: reduced ? 0 : 190 }]} />
            </Pressable>
          ))}
        </View>
      </GestureDetector>
      <Animated.Text key={phase} entering={reduced ? undefined : cueEnter} accessibilityLiveRegion="polite" style={s.cue}>
        {t(cues[phase])}
      </Animated.Text>
      <Text style={s.detail}>{t('exampleLight.stop')}</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 },
  title: { ...fonts.display(29, -1.5), lineHeight: 35, color: '#FFFFFF', flexShrink: 1 },
  detail: { ...fonts.regular(15, -0.25), lineHeight: 20, color: '#B9BBBD' },
  equipment: { textAlign: 'right', maxWidth: '45%' },
  stage: {
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F4ED',
    overflow: 'hidden', borderRadius: 18, borderCurve: 'continuous',
  },
  picture: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  stepThrough: { ...StyleSheet.absoluteFill, padding: 13, alignItems: 'flex-start' },
  countText: {
    ...fonts.regular(14, -0.42), lineHeight: 19, color: '#FFFFFF', fontVariant: ['tabular-nums'],
  },
  count: {
    paddingHorizontal: 11, paddingVertical: 5, backgroundColor: '#100F0EAA',
    borderRadius: 30, borderWidth: 1, borderColor: '#FFFFFF38',
  },
  control: {
    position: 'absolute', top: 12, right: 12, maxWidth: '68%', minHeight: 40, paddingHorizontal: 15,
    flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#141414D9',
    borderWidth: 1, borderColor: '#FFFFFF38', borderRadius: 30,
  },
  pressed: { opacity: 0.76 },
  controlText: { ...fonts.regular(15, -0.42), lineHeight: 20, color: '#FFFFFF', flexShrink: 1, textAlign: 'center' },
  track: { flexDirection: 'row', gap: 6, height: 40 },
  phase: { flex: 1, justifyContent: 'center' },
  bar: { height: 4, borderRadius: 3 },
  cue: { ...fonts.regular(18, -0.42), lineHeight: 23, minHeight: 48, color: '#FFFFFF' },
});
