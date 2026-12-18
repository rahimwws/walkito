import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useDerivedValue, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { PilotArt } from '@/features/technique';
import { fonts, stepsFor } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import { PHASES, TOTAL_MS, ringAt, type MovePhase } from '../../model/hold-sequence';
import { stretchEntry, type stretchFrame } from './first-move';

export const mint = '#8DF2DD';
const steps = stepsFor('fascia_stretch') ?? [];
const Arc = Animated.createAnimatedComponent(Circle);
const circumference = 2 * Math.PI * 41;
type Clock = Pick<SharedValue<number>, 'value'>;
type Frame = ReturnType<typeof stretchFrame>;

export function StretchArt({ width, clock, frame, animate }: {
  width: number;
  clock: Clock;
  frame: Frame;
  animate: boolean;
}) {
  const progress = useDerivedValue(() => stretchEntry(clock.value));
  const height = Math.round(width * 279 / 354);
  const canvasWidth = height * 4 / 3;
  const still = <Image source={steps[frame.image]?.image ?? undefined} accessible={false} fadeDuration={0}
    style={{ width: canvasWidth, height }} />;
  return (
    <View pointerEvents="none" style={[s.art, { width, height }]}>
      {animate && frame.holding ? (
        <PilotArt id="fascia_stretch" target={null} width={canvasWidth} steps={steps} phase="enter"
          progress={progress} stretchCueColor="#135D53">{still}</PilotArt>
      ) : still}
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
      <Svg width={90} height={90} style={s.ring}>
        <Circle cx={45} cy={45} r={41} fill="none" stroke="#FFFFFF22" strokeWidth={5} />
        <Arc cx={45} cy={45} r={41} fill="none" stroke={mint} strokeWidth={5} strokeLinecap="round"
          strokeDasharray={[circumference, circumference]} animatedProps={arc} />
      </Svg>
      {frame.done ? <HugeiconsIcon icon={Tick02Icon} size={38} color="#FFF" />
        : <Text maxFontSizeMultiplier={1.35} style={s.seconds}>{frame.secondsLeft}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  art: { alignSelf: 'center', alignItems: 'center', borderRadius: 19, overflow: 'hidden', backgroundColor: '#F7EFE7' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bar: { flex: 1, flexDirection: 'row', gap: 6 },
  segment: { backgroundColor: '#464748', height: 5, borderRadius: 3, overflow: 'hidden' },
  fill: { flex: 1, transformOrigin: 'left center' },
  left: { ...fonts.regular(15, -0.25), lineHeight: 20, color: '#DDDFDF', fontVariant: ['tabular-nums'] },
  dial: { width: 90, height: 90, alignItems: 'center', justifyContent: 'center' },
  ring: { ...StyleSheet.absoluteFill, transform: [{ rotate: '-90deg' }] },
  seconds: { ...fonts.medium(36, -1.3), color: '#FFF', fontVariant: ['tabular-nums'] },
});
