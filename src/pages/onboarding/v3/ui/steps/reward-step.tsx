import CheckmarkCircle02Icon from '@hugeicons/core-free-icons/CheckmarkCircle02Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { settle } from '@/shared/lib/motion';

import { HOLDS } from '../../model/hold-sequence';
import { sampleResult } from '../../model/sample-care';
import { aqua, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';
import { PreferencePhoto } from './preference-photo';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ARC_LENGTH = 140;

function HoldArc({ index, complete }: { index: number; complete: boolean }) {
  const reduced = useReducedMotion();
  const offset = useSharedValue(reduced ? 0 : ARC_LENGTH);
  useEffect(() => {
    offset.set(reduced ? 0 : withDelay(index * 160, settle(0, 520)));
  }, [index, offset, reduced]);
  const drawn = useAnimatedProps(() => ({ strokeDashoffset: offset.get() }));
  return (
    <AnimatedPath
      d="M85 9 A71 71 0 0 1 144 111"
      rotation={index * 120}
      origin="80,80"
      stroke={complete ? aqua : '#FFFFFF40'}
      strokeWidth={5}
      strokeLinecap="round"
      strokeDasharray={ARC_LENGTH}
      animatedProps={drawn}
      fill="none"
    />
  );
}

function HoldMedal({ holds }: { holds: number }) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    progress.set(reduced ? 1 : withDelay(480, settle(1, 300)));
  }, [progress, reduced]);
  const check = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: 0.965 + 0.035 * progress.get() }],
  }));
  return (
    <View style={s.medal}>
      <Svg width={166} height={166} viewBox="0 0 160 160" style={StyleSheet.absoluteFill}>
        {[0, 1, 2].map((index) => <HoldArc key={index} index={index} complete={index < holds} />)}
      </Svg>
      <Animated.View style={check}>
        <HugeiconsIcon icon={Tick02Icon} size={74} color={aqua} />
      </Animated.View>
    </View>
  );
}

export function RewardStep(page: V3StepProps) {
  const t = useT();
  const { sampleHolds, toe } = page.answers;
  const result = sampleResult(page.answers);
  const stopped = result === 'stopped';
  const count = Number(sampleHolds ?? (result === 'done' ? HOLDS : 0));
  const holds = !stopped && Number.isInteger(count) && count > 0 && count <= HOLDS ? count : 0;
  const lift = Array.isArray(toe) ? toe[0] : toe;
  const title = stopped ? t('planHabit.stopped')
    : holds === HOLDS ? t('planHabit.stretched')
    : holds ? t('planHabit.holds', { count: holds })
    : lift ? t('v3.reward.titleChecks') : t('sampleCare.skipped.title');
  const detail = stopped ? t('planHabit.rest')
    : holds ? t('planHabit.beforeStanding')
    : lift === 'yes' ? t('planHabit.lifted')
    : lift ? t('planHabit.difficult') : t('sampleCare.skipped.body');
  return (
    <PreferencePhoto page={page}>
      <View style={s.result}>
        {holds ? <HoldMedal holds={holds} /> : (
          <HugeiconsIcon icon={stopped ? Shield01Icon : CheckmarkCircle02Icon} size={65} color={aqua} />
        )}
        <Text accessibilityRole="header" style={s.title}>{title.replace(/[\[\]]/g, '')}</Text>
        <Text style={s.detail}>{detail}</Text>
      </View>
      <WhiteAction label={t('v3.reward.cta')} disabled={page.busy} onPress={() => page.next()} />
    </PreferencePhoto>
  );
}

const s = StyleSheet.create({
  result: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 24 },
  medal: { width: 166, height: 166, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  title: { ...fonts.display(39, -1.9), lineHeight: 42, color: '#FFF', textAlign: 'center' },
  detail: { ...fonts.regular(17, -0.42), lineHeight: 24, color: '#FFF', textAlign: 'center' },
});
