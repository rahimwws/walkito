import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion, ZoomIn } from 'react-native-reanimated';

import { v3MaxScale, v3Motion, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { heartRig, thumbsUpRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3PlanCard } from '@/shared/ui/v3/plan-card';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { MORNING_PAIN_SEED, morningPainOf } from '../../../model/journey';
import { hurts } from '../../model/steps';
import { firstAreaOf, placeKey, retestDate } from '../../model/pain-block';
import type { V3StepProps } from '../step-props';

/** When the card's first stamp comes down, after the card has arrived (spec: 420 ms). */
const STAMP_AT = 420;
const MASCOT = 88;

const rise = (delay: number) => FadeInDown.duration(320).delay(delay).reduceMotion(ReduceMotion.System);

/**
 * Screen `starting-point` (C05): two answers become the first lines of her
 * plan, with one explanation and a date to compare on. The plan card is born
 * here with its first stamp (success haptic as it lands); three empty slots
 * promise the rest. Nothing hurting: one row, another explanation, another
 * line from the mascot, and the disclaimer as fine print. Writes nothing.
 */
export function StartingPointStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  useV3ScreenTint('peach');
  const sore = hurts(answers);
  const area = firstAreaOf(answers.pain);
  const place = placeKey(answers);
  const score = morningPainOf(answers) ?? MORNING_PAIN_SEED;
  const date = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(retestDate(new Date()));
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLanded(true);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, STAMP_AT);
    return () => clearTimeout(timer);
  }, []);

  const rows = [
    { label: t('v3.card.where'), value: sore && place != null ? t(place) : t('v3.card.noPain') },
    ...(sore ? [{ label: t('v3.card.firstSteps'), value: t('v3.card.firstStepsValue', { score }) }] : []),
  ];
  // Hurting: one sentence beside the icon, no heading (the screen is one idea).
  const insight: { icon: 'seedling' | 'sunrise'; title?: string; text: string } = !sore
    ? { icon: 'seedling', title: t('v3.start.whyNoneTitle'), text: t('v3.start.whyNone') }
    : { icon: 'sunrise', text: area === 'heel' || area === 'foot' ? t('v3.start.whyHeel') : t('v3.start.whyOther') };

  return (
    <V3Body masked contentStyle={styles.content} footer={<V3Button label={t('v3.chrome.next')} onPress={() => next()} loading={busy} />}>
      <Animated.View entering={rise(0)}>
        <V3Display text={t('v3.start.title')} />
      </Animated.View>
      <Animated.View entering={ZoomIn.duration(v3Motion.timing.stepEnter).delay(120).reduceMotion(ReduceMotion.System)}>
        <V3PlanCard
          title={t('v3.card.title')}
          earned={landed ? 1 : 0}
          landing={landed ? 1 : undefined}
          stampLabel={landed ? t('v3.stamp.a11y') : undefined}
          rows={rows}
        />
      </Animated.View>
      <Animated.View entering={rise(520)} style={styles.insight}>
        {insight.title != null ? (
          <>
            <View style={styles.insightHead}>
              <FluentIcon name={insight.icon} size={26} />
              <Text style={styles.insightTitle} accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.body}>
                {insight.title}
              </Text>
            </View>
            <Text style={styles.insightText} maxFontSizeMultiplier={v3MaxScale.body}>
              {insight.text}
            </Text>
          </>
        ) : (
          <View style={styles.insightHead}>
            <FluentIcon name={insight.icon} size={26} />
            <Text style={[styles.insightText, styles.insightInline]} maxFontSizeMultiplier={v3MaxScale.body}>
              {insight.text}
            </Text>
          </View>
        )}
      </Animated.View>
      <Animated.View entering={rise(620)}>
        <V3MascotStage
          rig={sore ? heartRig : thumbsUpRig}
          state={sore ? 'idle' : 'happy'}
          bubble="beside"
          size={MASCOT}
          line={sore ? t('v3.start.recheck', { date }) : t('v3.start.recheckNone', { date })}
        />
      </Animated.View>
      {!sore && (
        <Text style={styles.fine} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('onboarding.pain.disclaimer')}
        </Text>
      )}
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.md, paddingTop: v3Space.md },
  insight: {
    gap: v3Space.sm,
    paddingVertical: v3Space.lg - 2,
    paddingHorizontal: v3Space.xl - v3Space.xs,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
  },
  insightHead: { flexDirection: 'row', alignItems: 'center', gap: v3Space.sm + 2, minHeight: v3Size.optionLead },
  insightTitle: { ...v3Type.bodyStrong, color: v3Palette.ink, flex: 1 },
  insightText: { ...v3Type.body, color: v3Palette.ink },
  insightInline: { flex: 1 },
  fine: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center', marginTop: v3Space.sm },
});
