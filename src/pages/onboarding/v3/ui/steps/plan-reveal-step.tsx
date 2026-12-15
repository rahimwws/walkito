import { useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { wakeLabel } from '@/entities/notifications';
import { todayKey } from '@/entities/program';
import { FIRST_STEPS } from '@/entities/protocols';
import { DAY_ONE_MINUTES } from '@/features/first-session';
import { v3MaxScale, v3Palette, v3Pastels, v3Radius, v3Shadow, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { dayLabel } from '@/shared/lib/plan-checks';
import { FluentIcon, type FluentName } from '@/shared/ui/fluent-icon';
import { heartRig, trophyRig } from '@/shared/ui/mascot';
import { V3Button } from '@/shared/ui/v3/button';
import { V3MascotStage } from '@/shared/ui/v3/mascot-stage';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { planCardTitle, rhythmOf } from '../../model/plan-card';
import { V3Enter } from '../enter';
import type { V3StepProps } from '../step-props';
import { yourPlan } from './your-plan';

function useStartDate() {
  const [start, setStart] = useState(() => todayKey());
  useEffect(() => {
    const refresh = () => setStart(todayKey());
    const timer = setTimeout(refresh, new Date().setHours(24, 0, 0, 250) - Date.now());
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [start]);
  return start;
}

export function PlanRevealStep({ answers, next, busy, canContinue }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  const { width, height, fontScale } = useWindowDimensions();
  const compact = width < 375 || height < 740 || fontScale > 1.15;
  const start = useStartDate();
  const plan = yourPlan(answers, start);
  const date = (day: Date) => dayLabel(day.getTime(), language);
  const place = plan.place ? t(plan.place) : null;
  useV3ScreenTint('mint');

  return (
    <V3Body
      masked
      contentStyle={styles.content}
      footer={
        <>
          <Text style={styles.note} maxFontSizeMultiplier={v3MaxScale.chrome}>
            {t('yourPlanCare.noCharge')}
          </Text>
          <V3Button label={t('yourPlanCare.options')} onPress={() => next()} loading={busy} disabled={!canContinue} />
        </>
      }>
      <View style={styles.head}>
        <View style={styles.headText}>
          <View style={styles.chip}>
            <FluentIcon name={plan.rest ? 'heart' : 'sparkles'} size={20} />
            <Text style={styles.chipText} maxFontSizeMultiplier={v3MaxScale.chrome}>
              {planCardTitle(answers, t)}
            </Text>
          </View>
          <Text style={styles.goal} accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.title}>
            {plan.goal?.label(t) ?? t('v3.reveal.eyebrow')}
          </Text>
        </View>
        {fontScale <= 1.3 && (
          <V3Enter kind="pop">
            <V3MascotStage
              rig={plan.rest ? heartRig : trophyRig}
              state={plan.rest ? 'idle' : 'happy'}
              size={compact ? 76 : 102}
              surface={v3Pastels.mint}
            />
          </V3Enter>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.heading} accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.body}>
          {t('v3.reveal.cardTitle')}
        </Text>
        {place != null && (
          <Text style={styles.detail} maxFontSizeMultiplier={v3MaxScale.body}>
            {plan.duration ? t('yourPlanCare.where', { place, duration: plan.duration.label(t) }) : place}
          </Text>
        )}
        {plan.rhythm && (
          <Text style={styles.target} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('yourPlanCare.week', { rhythm: rhythmOf(answers, t) })}
          </Text>
        )}
        <Milestone
          icon={plan.rest ? 'rest' : 'timer'}
          title={plan.rest ? t('yourPlanCare.checkIn') : t('yourPlanCare.today', { duration: t('quick.minutes', { count: DAY_ONE_MINUTES }) })}
          body={t(plan.today)}
        />
        {plan.rest && (
          <Text style={styles.detail} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('gentleCare.safety')}
          </Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.heading} accessibilityRole="header" maxFontSizeMultiplier={v3MaxScale.body}>
          {t('v3.reveal.aheadTitle')}
        </Text>
        <Milestone
          icon="sunrise"
          title={plan.wake == null ? t('yourPlanCare.tomorrow') : t('yourPlanCare.wake', { time: wakeLabel(plan.wake, language) })}
          body={plan.rest ? t('tomorrowCare.body') : t('yourPlanCare.morning', { duration: t('quick.minutes', { count: FIRST_STEPS.minutes }) })}
        />
        <Milestone icon="book" title={date(plan.third)} body={t('yourPlanCare.three')} />
        <Milestone
          icon="calendar"
          title={t('yourPlanCare.subscription')}
          body={plan.check ? t('yourPlanCare.check', { date: date(plan.check) }) : t('yourPlanCare.sessions')}
        />
        <Milestone icon="target" title={date(plan.review)} body={t('yourPlanCare.review')} />
      </View>
    </V3Body>
  );
}

function Milestone({ icon, title, body }: { icon: FluentName; title: string; body: string }) {
  return (
    <View style={styles.milestone} accessible>
      <FluentIcon name={icon} size={24} />
      <View style={styles.copy}>
        <Text style={styles.label} maxFontSizeMultiplier={v3MaxScale.body}>{title}</Text>
        <Text style={styles.detail} maxFontSizeMultiplier={v3MaxScale.body}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: v3Space.xs, gap: v3Space.lg },
  head: { flexDirection: 'row', alignItems: 'center', gap: v3Space.sm },
  headText: { flex: 1, gap: v3Space.md },
  chip: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.sm,
    paddingVertical: v3Space.sm,
    paddingHorizontal: v3Space.md,
    borderRadius: v3Radius.option,
    backgroundColor: v3Palette.surface,
  },
  chipText: { ...v3Type.label, flexShrink: 1, color: v3Palette.ink },
  goal: { ...v3Type.title, color: v3Palette.ink },
  card: {
    gap: v3Space.xs,
    padding: v3Space.lg,
    borderRadius: v3Radius.card,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
    boxShadow: v3Shadow.card,
  },
  heading: { ...v3Type.bodyStrong, color: v3Palette.ink },
  target: { ...v3Type.label, color: v3Palette.violet },
  milestone: {
    flexDirection: 'row',
    gap: v3Space.md,
    marginTop: v3Space.sm,
    paddingTop: v3Space.md,
    borderTopColor: v3Palette.line,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  copy: { flex: 1, gap: 2 },
  label: { ...v3Type.label, color: v3Palette.ink },
  detail: { ...v3Type.caption, color: v3Palette.inkMuted },
  note: { ...v3Type.caption, color: v3Palette.inkMuted, textAlign: 'center' },
});
