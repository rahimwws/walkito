import CheckmarkCircle02Icon from '@hugeicons/core-free-icons/CheckmarkCircle02Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { settle } from '@/shared/lib/motion';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { HOLDS } from '../../model/hold-sequence';
import { sampleResult } from '../../model/sample-care';
import { aqua, sheet, WhiteAction } from '../question';
import type { V3StepProps } from '../step-props';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const ARC_LENGTH = 143;

function HoldArc({ index }: { index: number }) {
  const reduced = useReducedMotion();
  const offset = useSharedValue(reduced ? 0 : ARC_LENGTH);
  useEffect(() => {
    offset.set(reduced ? 0 : withDelay(index * 160, settle(0, 520)));
  }, [index, offset, reduced]);
  const drawn = useAnimatedProps(() => ({ strokeDashoffset: offset.get() }));
  return (
    <AnimatedPath
      d="M80 9 A71 71 0 0 1 144.35 110"
      rotation={index * 120}
      origin="80,80"
      stroke={aqua}
      strokeWidth={4.5}
      strokeDasharray={ARC_LENGTH}
      animatedProps={drawn}
      fill="none"
    />
  );
}

function HoldMedal() {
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
      <Svg width={160} height={160} viewBox="0 0 160 160" style={StyleSheet.absoluteFill}>
        {[0, 1, 2].map((index) => <HoldArc key={index} index={index} />)}
      </Svg>
      <Animated.View style={check}>
        <HugeiconsIcon icon={Tick02Icon} size={74} color={aqua} />
      </Animated.View>
    </View>
  );
}

export function RewardStep(page: V3StepProps) {
  const t = useT();
  const { top, bottom } = useSafeAreaInsets();
  const { sampleHolds, toe } = page.answers;
  const result = sampleResult(page.answers);
  const stopped = result === 'stopped';
  const count = Number(sampleHolds ?? (result === 'done' ? HOLDS : 0));
  const complete = result === 'done' && count === HOLDS;
  const partial = result === 'tried' && Number.isInteger(count) && count > 0 && count < HOLDS;
  const lift = Array.isArray(toe) ? toe[0] : toe;
  const title = stopped ? t('planHabit.stopped')
    : complete ? t('planHabit.stretched')
    : partial ? t('planHabit.holds', { count })
    : lift ? t('planHabit.checksSaved') : t('sampleCare.skipped.title');
  const detail = stopped ? t('planHabit.rest')
    : complete ? t('planHabit.beforeStanding')
    : result === 'tried' ? t('planHabit.early')
    : t('planHabit.later');
  return (
    <ReplayMask style={[sheet.fill, { paddingTop: top, paddingBottom: Math.max(bottom, 16) }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.result}>
        {complete ? <HoldMedal /> : (
          <View style={s.medal}>
            <View style={s.ring}>
              <HugeiconsIcon icon={stopped ? Shield01Icon : CheckmarkCircle02Icon} size={73} color={aqua} />
            </View>
          </View>
        )}
        <Text accessibilityRole="header" style={s.title}>{title.replace(/[\[\]]/g, '')}</Text>
        <Text style={s.detail}>{detail}</Text>
      </ScrollView>
      <View style={s.footer}>
        <WhiteAction label={t('v3.reward.cta')} disabled={page.busy} onPress={() => page.next()} />
      </View>
    </ReplayMask>
  );
}

const s = StyleSheet.create({
  result: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 24, paddingHorizontal: 32 },
  medal: { width: 160, height: 160, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  ring: { width: 146, height: 146, borderWidth: 4.5, borderRadius: 73, borderColor: '#302B40', alignItems: 'center', justifyContent: 'center' },
  title: { ...fonts.display(34, -1.3), lineHeight: 40, color: '#F5F5F7', textAlign: 'center' },
  detail: { ...fonts.regular(18, -0.42), marginTop: 16, lineHeight: 25, color: '#BFBCC9', textAlign: 'center' },
  footer: { paddingHorizontal: 16, paddingTop: 12 },
});
