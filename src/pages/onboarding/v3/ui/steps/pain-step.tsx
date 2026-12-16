import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  FadeIn,
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { MAX_ZONES, ZONE_LABEL_KEYS, toggleZone, type LegZone } from '@/entities/leg-zone';
import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Shadow, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { pointingRig } from '@/shared/ui/mascot';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { V3Ask } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { LEG_BOX, V3Leg, landmarkAt, type LegLandmarkKey } from '@/shared/ui/v3/drawings';

import { openingCareOf } from '../../model/opening-care';
import { PAIN_SPOTS } from '../../model/pain-block';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

const SHORT_SCREEN = 740;
const SPOT = 22;
const SPOT_PICKED = 26;
const HALO = 42;

export function PainStep({ answers, setAnswer, next, busy, canContinue }: V3StepProps) {
  const t = useT();
  const { height } = useWindowDimensions();
  const { zones, side } = openingCareOf(answers);
  const [full, setFull] = useState(false);
  const nudge = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  const toggle = (zone: LegZone) => {
    const after = toggleZone(zones, zone);
    if (after == null) {
      setFull(true);
      if (!reduceMotion) nudge.value = withSequence(withTiming(6, { duration: 60 }), withTiming(0, { duration: 60 }));
      return;
    }
    void Haptics.selectionAsync();
    setFull(false);
    setAnswer([...after], 'pain');
  };

  const hint = useAnimatedStyle(() => ({ transform: [{ translateX: nudge.value }] }));

  return (
    <V3Ask
      tint="peach"
      rig={pointingRig}
      mirrored
      line={t('openingCare.where')}
      masked
      sheetStyle={styles.sheet}
      footer={
        <ReplayMask style={styles.actions}>
          {zones.length > 0 && (
            <>
              <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.sideAsk} maxFontSizeMultiplier={v3MaxScale.title}>
                {t('openingCare.whichSide')}
              </Text>
              <View accessibilityRole="radiogroup" style={styles.chips}>
                {V3_QUESTIONS.side.options.map((option) => {
                  const selected = side?.value === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityLabel={option.label(t)}
                      accessibilityState={{ checked: selected }}
                      style={[styles.side, selected && styles.sideOn]}
                      onPress={() => {
                        void Haptics.selectionAsync();
                        setAnswer([option.value], 'side');
                      }}>
                      <View style={[styles.radio, selected && styles.radioOn]}>
                        {selected && <HugeiconsIcon icon={Tick02Icon} size={13} color={v3Palette.onViolet} strokeWidth={3} />}
                      </View>
                      <Text style={styles.chipLabel} maxFontSizeMultiplier={v3MaxScale.chrome}>
                        {option.label(t)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <V3Button label={t('v3.chrome.next')} disabled={side == null || !canContinue} loading={busy} onPress={() => next()} />
            </>
          )}
          <V3Button
            label={t('openingCare.none')}
            variant={zones.length === 0 ? 'secondary' : 'ghost'}
            size="small"
            disabled={busy}
            onPress={() => {
              setAnswer(['none'], 'pain');
              next({ pain: ['none'] });
            }}
          />
        </ReplayMask>
      }>
      <Animated.View style={hint}>
        <Animated.Text
          key={full ? 'full' : 'hint'}
          accessibilityLiveRegion="polite"
          entering={FadeIn.duration(v3Motion.timing.fade).reduceMotion(ReduceMotion.System)}
          style={styles.hint}
          maxFontSizeMultiplier={v3MaxScale.body}>
          {full ? t('v3.pain.full', { count: MAX_ZONES }) : t('v3.pain.hint', { count: MAX_ZONES })}
        </Animated.Text>
      </Animated.View>
      <LegCard picked={zones} onToggle={toggle} small={height < SHORT_SCREEN} />
      <View style={styles.chips}>
        {PAIN_SPOTS.map((zone) => (
          <Chip key={zone} label={t(ZONE_LABEL_KEYS[zone])} picked={zones.includes(zone)} onPress={() => toggle(zone)} />
        ))}
      </View>
      {zones.length > 0 && (
        <Text style={styles.hint} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('onboarding.pain.disclaimer')}
        </Text>
      )}
    </V3Ask>
  );
}

function LegCard({ picked, onToggle, small }: { picked: readonly LegZone[]; onToggle: (zone: LegZone) => void; small: boolean }) {
  const [width, setWidth] = useState(0);
  const legWidth = Math.min(width, LEG_BOX.width) * (small ? 0.85 : 1);
  const legHeight = (legWidth * LEG_BOX.height) / LEG_BOX.width;
  const left = (width - legWidth) / 2;
  return (
    <View style={styles.card} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && (
        <View style={{ width, height: legHeight + v3Space.xs + v3Size.target / 2, alignItems: 'center', paddingTop: v3Space.xs }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <V3Leg width={legWidth} />
          {PAIN_SPOTS.map((zone) => {
            const at = landmarkAt(zone as LegLandmarkKey, legWidth);
            return (
              <Spot
                key={zone}
                picked={picked.includes(zone)}
                x={left + at.x}
                y={v3Space.xs + at.y}
                onPress={() => onToggle(zone)}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}

function Spot({ picked, x, y, onPress }: { picked: boolean; x: number; y: number; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const on = useSharedValue(picked ? 1 : 0);
  const halo = useSharedValue(0);
  const mounted = useSharedValue(0);

  useEffect(() => {
    on.value = reduceMotion
      ? withTiming(picked ? 1 : 0, { duration: v3Motion.timing.select, reduceMotion: ReduceMotion.Never })
      : withSpring(picked ? 1 : 0, { ...v3Motion.spring.pop, reduceMotion: ReduceMotion.Never });
    if (picked && mounted.value === 1 && !reduceMotion) {
      halo.value = 0;
      halo.value = withTiming(1, { duration: 500, reduceMotion: ReduceMotion.Never });
    }
    mounted.value = 1;
  }, [picked, on, halo, mounted, reduceMotion]);

  const rest = useAnimatedStyle(() => ({ opacity: 1 - Math.min(on.value, 1), transform: [{ scale: 1 - 0.1 * Math.min(on.value, 1) }] }));
  const chosen = useAnimatedStyle(() => ({ opacity: Math.min(Math.max(on.value, 0), 1), transform: [{ scale: reduceMotion ? 1 : 0.6 + 0.4 * on.value }] }));
  const pulse = useAnimatedStyle(() => ({ opacity: 0.7 * (1 - halo.value) * (halo.value > 0 ? 1 : 0), transform: [{ scale: 0.8 + 1.1 * halo.value }] }));

  return (
    <Pressable
      accessible={false}
      onPress={onPress}
      hitSlop={0}
      style={[styles.spotHit, { left: x - v3Size.target / 2, top: y - v3Size.target / 2 }]}>
      <Animated.View pointerEvents="none" style={[styles.halo, pulse]} />
      <Animated.View pointerEvents="none" style={[styles.chosen, chosen]}>
        <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.spot, rest]}>
        <View style={styles.dot} />
      </Animated.View>
    </Pressable>
  );
}

function Chip({ label, picked, onPress }: { label: string; picked: boolean; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const on = useSharedValue(picked ? 1 : 0);
  useEffect(() => {
    on.value = withTiming(picked ? 1 : 0, { duration: 120, reduceMotion: ReduceMotion.Never });
  }, [picked, on, reduceMotion]);
  const face = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [v3Palette.surface, v3Palette.violetSoft]),
    borderColor: interpolateColor(on.value, [0, 1], [v3Palette.surface, v3Palette.violet]),
  }));
  return (
    <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: picked }} onPress={onPress} style={styles.chipHit}>
      <Animated.View style={[styles.chip, face]}>
        {picked && (
          <View style={styles.tick}>
            <HugeiconsIcon icon={Tick02Icon} size={15} color={v3Palette.violet} strokeWidth={2.6} />
          </View>
        )}
        <Text style={styles.chipLabel} maxFontSizeMultiplier={v3MaxScale.chrome}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: v3Space.md },
  actions: { gap: v3Space.sm },
  sideAsk: { ...v3Type.bodyStrong, color: v3Palette.ink, textAlign: 'center' },
  side: {
    flexGrow: 1,
    minHeight: v3Size.target,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: v3Space.xs,
    paddingHorizontal: v3Space.sm,
    borderRadius: v3Radius.pill,
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
    backgroundColor: v3Palette.surface,
  },
  sideOn: { borderColor: v3Palette.violet, backgroundColor: v3Palette.violetSoft },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: v3Size.line,
    borderColor: v3Palette.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: v3Palette.violet, backgroundColor: v3Palette.violet },
  hint: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center' },
  card: { borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface, overflow: 'hidden', boxShadow: v3Shadow.small },
  spotHit: { position: 'absolute', width: v3Size.target, height: v3Size.target, alignItems: 'center', justifyContent: 'center' },
  spot: { position: 'absolute', width: SPOT, height: SPOT, borderRadius: SPOT / 2, borderWidth: 2.5, borderColor: v3Palette.ink, backgroundColor: v3Palette.surface, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: v3Palette.ink },
  chosen: { position: 'absolute', width: SPOT_PICKED, height: SPOT_PICKED, borderRadius: SPOT_PICKED / 2, backgroundColor: v3Palette.violet, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: HALO, height: HALO, borderRadius: HALO / 2, backgroundColor: v3Palette.violet },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: v3Space.sm },
  chipHit: { maxWidth: '100%' },
  chip: {
    minHeight: v3Size.target,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: v3Space.xl,
    borderRadius: v3Radius.pill,
    borderWidth: v3Size.line,
  },
  tick: { position: 'absolute', left: v3Space.xs },
  chipLabel: { ...v3Type.label, color: v3Palette.ink, flexShrink: 1, textAlign: 'center' },
});
