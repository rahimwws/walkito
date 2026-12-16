import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { idleRig, thumbsUpRig } from '@/shared/ui/mascot';
import { V3Ask, useV3AskReply } from '@/shared/ui/v3/ask';
import { V3Button } from '@/shared/ui/v3/button';
import { V3OptionCard } from '@/shared/ui/v3/option-card';

import { listOf } from '../../model/flow';
import { placeKey, sideAskKey } from '../../model/pain-block';
import type { V3StepProps } from '../step-props';

/**
 * Screen `side` (C03): left, right or both, and the first time the app says
 * her own words back (`{place}. Got it.` with `Left heel` in it, one
 * catalogue string per place and side). A tap is the answer; the mascot
 * names the place and the screen moves on by itself. The disclaimer stands
 * at the foot of the sheet, where a half-empty screen has room for it.
 */
export function SideStep({ answers, answer, setAnswer, next, busy }: V3StepProps) {
  const t = useT();
  const chosen = listOf(answer)[0];
  const { stage, screenReader, pick } = useV3AskReply();

  const choose = (value: string) => {
    setAnswer([value]);
    const place = placeKey(answers, value);
    pick(
      { rig: thumbsUpRig, state: 'happy', line: place == null ? undefined : t('v3.side.reply', { place: t(place) }) },
      () => next(),
      value === chosen,
    );
  };

  return (
    <V3Ask
      tint="peach"
      rig={idleRig}
      line={t(sideAskKey(answers.pain))}
      stage={stage}
      masked
      sheetStyle={styles.sheet}
      footer={screenReader ? <V3Button label={t('v3.chrome.next')} onPress={() => next()} disabled={chosen == null} loading={busy} /> : undefined}>
      <View accessibilityRole="radiogroup" style={styles.tiles}>
        <FootTile label={t('onboarding.side.left')} mirrored selected={chosen === 'left'} onPress={() => choose('left')} />
        <FootTile label={t('onboarding.side.right')} selected={chosen === 'right'} onPress={() => choose('right')} />
      </View>
      <V3OptionCard label={t('onboarding.side.both')} selected={chosen === 'both'} onPress={() => choose('both')} />
      <Text style={styles.fine} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('onboarding.pain.disclaimer')}
      </Text>
    </V3Ask>
  );
}

const TOES = [
  [19, 23, 10, 12],
  [41, 15, 7, 9],
  [57, 16, 6.5, 8],
  [71, 21, 6, 7.5],
  [82, 31, 5, 6.5],
] as const;
const SOLE =
  'M15 54 C16 43 29 38 44 39 C60 40 77 45 80 59 C83 73 78 88 74 102 C71 114 64 123 54 123 C44 123 38 115 38 104 C38 92 35 84 27 77 C19 70 14 63 15 54 Z';

/** A footprint in outline (asset F-02): white inside, the line in ink, or violet once chosen. */
function Footprint({ color, mirrored }: { color: string; mirrored: boolean }) {
  return (
    <Svg width={92} height={128} viewBox="0 0 92 128" fill="none" style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d={SOLE} fill={v3Palette.surface} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      {TOES.map(([cx, cy, rx, ry]) => (
        <Ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill={v3Palette.surface} stroke={color} strokeWidth={4.5} />
      ))}
    </Svg>
  );
}

function FootTile({ label, mirrored = false, selected, onPress }: { label: string; mirrored?: boolean; selected: boolean; onPress: () => void }) {
  const { fontScale } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const on = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    on.value = reduceMotion
      ? withTiming(selected ? 1 : 0, { duration: v3Motion.timing.select, reduceMotion: ReduceMotion.Never })
      : withSpring(selected ? 1 : 0, { ...v3Motion.spring.select, reduceMotion: ReduceMotion.Never });
  }, [selected, on, reduceMotion]);

  const face = useAnimatedStyle(() => {
    const at = Math.min(Math.max(on.value, 0), 1);
    return {
      backgroundColor: interpolateColor(at, [0, 1], [v3Palette.surface, v3Palette.violetSoft]),
      borderColor: interpolateColor(at, [0, 1], [v3Palette.line, v3Palette.violet]),
      transform: reduceMotion ? [] : [{ scale: 1 - pressed.value * (1 - v3Motion.pressScale.card) }],
    };
  });
  const badge = useAnimatedStyle(() => ({ opacity: Math.min(Math.max(on.value, 0), 1), transform: [{ scale: reduceMotion ? 1 : 0.4 + 0.6 * on.value }] }));

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      style={[styles.tileHit, { minWidth: 100 * Math.min(fontScale, v3MaxScale.body) + 2 * (v3Space.md + v3Size.line) }]}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: v3Motion.timing.pressIn, reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}>
      <Animated.View style={[styles.tile, face]}>
        <Animated.View style={[styles.badge, badge]}>
          <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />
        </Animated.View>
        <Footprint color={selected ? v3Palette.violet : v3Palette.ink} mirrored={mirrored} />
        <Text style={styles.tileLabel} maxFontSizeMultiplier={v3MaxScale.body}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: v3Space.md - 2 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: v3Space.md },
  tileHit: { flexGrow: 1, flexBasis: '45%' },
  tile: {
    minHeight: 206,
    alignItems: 'center',
    justifyContent: 'center',
    gap: v3Space.md,
    padding: v3Space.md,
    borderRadius: v3Radius.option,
    borderCurve: 'continuous',
    borderWidth: v3Size.line,
  },
  tileLabel: { ...v3Type.bodyStrong, color: v3Palette.ink, textAlign: 'center' },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: v3Palette.violet,
  },
  fine: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center', marginTop: v3Space.xl, paddingHorizontal: v3Space.sm },
});
