import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';

import { v3Fonts, v3MaxScale, v3Palette, v3Size, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { celebrateRig, thinkingRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3PlanCard } from '@/shared/ui/v3/plan-card';
import { V3Ring } from '@/shared/ui/v3/ring';
import { V3Body } from '@/shared/ui/v3/screen';
import { useVariant } from '@/shotik/switch';

import { BUILD_HOLD_MS, BUILD_MS, buildProgress, rowsTicked } from '../../model/building';
import { V3Enter } from '../enter';
import type { V3StepProps } from '../step-props';
import { useV3PlanCard } from '../use-plan-card';

/** The clock is read this often; the ring and the rows follow it. */
const FRAME_MS = 60;
const MASCOT = 96;
/** Shotik F-3 variant: a shorter loader, a 2.4 s fill and a 0.4 s hold. */
const SHORT_BUILD_MS = 2400;
const SHORT_HOLD_MS = 400;

/**
 * Screen `building` (spec C24): five seconds in which her answers become the
 * plan. A ring fills with the percentage rolling beside it, and her own plan
 * card, with three stamps already on it, ticks its five rows in one by one:
 * where it hurts, how week one starts, what she is working toward, her
 * rhythm and the time of her first step. At 100% the mascot celebrates and
 * the plan arrives by itself 700 ms later. A tap anywhere jumps to 100%.
 *
 * With VoiceOver or Reduce Motion nothing advances by itself: the ring is
 * full, every row is ticked and a button waits.
 */
export function BuildingStep({ answers, next }: V3StepProps) {
  const v = useVariant('onb_fndappc200c');
  const t = useT();
  const language = useLanguage();
  const reduceMotion = useReducedMotion();
  const [reader, setReader] = useState<boolean | null>(null);
  const [progress, setProgress] = useState(0);
  const clock = useRef<ReturnType<typeof setInterval> | null>(null);
  const still = reduceMotion || reader === true;
  const done = progress >= 1;

  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => live && setReader(on));
    return () => {
      live = false;
    };
  }, []);

  const stop = () => {
    if (clock.current != null) clearInterval(clock.current);
    clock.current = null;
  };

  useEffect(() => {
    if (reader == null) return undefined;
    if (still) {
      setProgress(1);
      return undefined;
    }
    const started = Date.now();
    clock.current = setInterval(() => {
      const elapsed = Date.now() - started;
      const share = v === 'variant' ? buildProgress((elapsed * BUILD_MS) / SHORT_BUILD_MS) : buildProgress(elapsed);
      setProgress(share);
      if (share >= 1) stop();
    }, FRAME_MS);
    return stop;
  }, [reader, still]);

  const ticked = rowsTicked(progress);
  const lastTicked = useRef(0);
  useEffect(() => {
    if (ticked > lastTicked.current && !still) void Haptics.selectionAsync();
    lastTicked.current = ticked;
  }, [ticked, still]);

  // The plan is ready: a success haptic, a beat to read it, and the next screen.
  useEffect(() => {
    if (!done || still) return undefined;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const timer = setTimeout(() => next(), v === 'variant' ? SHORT_HOLD_MS : BUILD_HOLD_MS);
    return () => clearTimeout(timer);
    // Once, as it completes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const jump = () => {
    if (done) return;
    stop();
    setProgress(1);
  };

  const card = useV3PlanCard(answers, 'building', { ticked });
  const percent = useMemo(() => new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }), [language]);
  const shown = Math.min(Math.round(progress * 100), 100);

  return (
    <V3Body
      masked
      footer={still && reader != null ? <V3Button label={t('v3.building.cta')} onPress={() => next()} /> : undefined}>
      <Pressable accessible={false} onPress={jump} style={styles.fill}>
        <V3Enter style={styles.head}>
          <V3Ring progress={progress} accessibilityLabel={t('v3.building.title')}>
            <View style={styles.disc}>
              <V3MascotStage rig={done ? celebrateRig : thinkingRig} state={done ? 'celebrate' : 'thinking'} size={MASCOT} surface={v3Palette.surface} />
            </View>
          </V3Ring>
          <View style={styles.words}>
            <Animated.Text
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={styles.percent}
              maxFontSizeMultiplier={v3MaxScale.display}
              numberOfLines={1}
              adjustsFontSizeToFit>
              {percent.format(shown / 100)}
            </Animated.Text>
            <Animated.Text
              key={done ? 'done' : 'running'}
              entering={FadeIn.duration(180)}
              accessibilityRole="header"
              accessibilityLiveRegion="polite"
              accessibilityHint={still ? undefined : t('v3.building.a11ySkip')}
              style={styles.title}
              maxFontSizeMultiplier={v3MaxScale.title}>
              {done ? t('v3.building.done') : t('v3.building.title')}
            </Animated.Text>
          </View>
        </V3Enter>
        <V3Enter delay={120}>
          <V3PlanCard {...card} />
        </V3Enter>
      </Pressable>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  fill: { gap: v3Space.xl, paddingTop: v3Space.xs },
  head: { flexDirection: 'row', alignItems: 'center', gap: v3Space.lg },
  disc: {
    width: v3Size.ringSize - 2 * v3Size.ringStroke,
    height: v3Size.ringSize - 2 * v3Size.ringStroke,
    borderRadius: v3Size.ringSize,
    backgroundColor: v3Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flex: 1, gap: v3Space.xs },
  percent: { ...v3Fonts.bold(56, -1.5), lineHeight: 58, color: v3Palette.ink, fontVariant: ['tabular-nums'] },
  title: { ...v3Type.bubble, color: v3Palette.ink },
});
