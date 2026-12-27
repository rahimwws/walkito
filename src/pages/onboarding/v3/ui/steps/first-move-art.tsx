import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing, useAnimatedProps, useAnimatedStyle, useDerivedValue, withTiming, type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { SoftArt } from '@/features/onboarding-offer';
import { fonts } from '@/shared/config';
import type { ExerciseSide } from '@/shared/lib/exercise-side';
import { useT } from '@/shared/lib/i18n';
import { ExerciseGuide, guideFor } from '@/shared/ui/exercise-guide';

import { HOLD_MS, PHASES, REST_MS, TOTAL_MS, ringAt, type MovePhase } from '../../model/hold-sequence';
import { RELEASE_MS, stretchProgress, type stretchFrame } from './first-move';

export const mint = '#85E6DD';
const track = '#40394E';
const Arc = Animated.createAnimatedComponent(Circle);
const circumference = 2 * Math.PI * 42;
type Clock = Pick<SharedValue<number>, 'value'>;
type Frame = ReturnType<typeof stretchFrame>;

export function StretchArt({ width, height, clock, holding, animate, ready, playing, side }: {
  width: number;
  height: number;
  clock: Clock;
  holding: boolean;
  animate: boolean;
  ready: boolean;
  playing: boolean;
  side: ExerciseSide;
}) {
  const guide = guideFor('fascia_stretch');
  const playhead = useDerivedValue(() => {
    if (clock.value < TOTAL_MS) return clock.value;
    return withTiming(TOTAL_MS + REST_MS - 1, { duration: REST_MS, easing: Easing.linear });
  });
  const progress = useDerivedValue(() => {
    if (!animate) return holding ? 1 : 0;
    if (clock.value >= TOTAL_MS) return withTiming(0, { duration: RELEASE_MS, easing: Easing.inOut(Easing.sin) });
    return stretchProgress(clock.value);
  });
  return (
    <View pointerEvents="none" style={[s.art, { width, height }]}>
      {guide ? <ExerciseGuide id="fascia_stretch" guide={guide} side={side} width={width} height={height} fit="cover"
        playing={ready || playing} clock={ready ? undefined : {
          progress: playhead, seconds: 0.001, pace: { hold: HOLD_MS / 1000, period: (HOLD_MS + REST_MS) / 1000, skipOpening: true },
        }} />
        : <SoftArt name="stretch" width={width} height={height} fit="cover" progress={progress} trace={holding} />}
    </View>
  );
}

function Segment({ phase, clock }: { phase: MovePhase; clock: Clock }) {
  const length = phase.end - phase.start;
  const fill = useAnimatedStyle(() => ({
    transform: [{ scaleX: Math.max(0, Math.min(1, (clock.value - phase.start) / length)) }],
  }));
  return (
    <View style={[s.segment, { flex: length / 1000 }]}>
      <Animated.View style={[s.fill, { backgroundColor: phase.kind === 'hold' ? mint : '#FFF' }, fill]} />
    </View>
  );
}

export function StretchProgress({ clock, left }: { clock: Clock; left: number }) {
  const t = useT();
  return (
    <View style={s.row}>
      <View style={s.bar}>
        {PHASES.map((phase) => <Segment key={phase.start} phase={phase} clock={clock} />)}
      </View>
      <Text maxFontSizeMultiplier={1.4} style={s.left}>
        {t('sampleCare.left', { time: `0:${String(left).padStart(2, '0')}` })}
      </Text>
    </View>
  );
}

export function StretchDial({ clock, frame, label }: { clock: Clock; frame: Frame; label: string }) {
  const t = useT();
  const arc = useAnimatedProps(() => ({
    strokeDashoffset: clock.value >= TOTAL_MS ? 0 : circumference * (1 - ringAt(clock.value)),
  }));
  return (
    <View style={s.dial} accessible accessibilityRole="timer" accessibilityLabel={label}
      accessibilityValue={frame.done ? undefined : { text: t('v3.move.a11ySeconds', { count: frame.secondsLeft }) }}>
      <Svg width={89} height={89} style={s.ring}>
        <Circle cx={44.5} cy={44.5} r={42} fill="none" stroke={track} strokeWidth={5} />
        <Arc cx={44.5} cy={44.5} r={42} fill="none" stroke={mint} strokeWidth={5}
          strokeDasharray={[circumference, circumference]} animatedProps={arc} />
      </Svg>
      {frame.done ? <HugeiconsIcon icon={Tick02Icon} size={34} strokeWidth={2} color="#F5F5F7" />
        : <Text maxFontSizeMultiplier={1.35} style={s.seconds}>{frame.secondsLeft}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  art: { alignSelf: 'center', borderRadius: 22, overflow: 'hidden', backgroundColor: '#F8F2ED' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  bar: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: { backgroundColor: track, height: 5, borderRadius: 3, overflow: 'hidden' },
  fill: { flex: 1, transformOrigin: 'left center' },
  left: { ...fonts.regular(17, -0.55), lineHeight: 22, color: '#BFBCC9', fontVariant: ['tabular-nums'] },
  dial: { width: 89, height: 89, alignItems: 'center', justifyContent: 'center' },
  ring: { ...StyleSheet.absoluteFill, transform: [{ rotate: '-90deg' }] },
  seconds: { ...fonts.regular(36, -1.3), color: '#F5F5F7', fontVariant: ['tabular-nums'] },
});
