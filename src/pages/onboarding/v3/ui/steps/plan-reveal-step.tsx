import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StyleSheet, Text, View } from 'react-native';

import { leadGoal } from '@/entities/profile';
import { planSessionDone, usePlanVersion, useLogsVersion, weekPlan, type DayType } from '@/entities/program';
import { v3MaxScale, v3Palette, v3Radius, v3Shadow, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT, type Key } from '@/shared/lib/i18n';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { listOf } from '../../model/flow';
import { V3Enter } from '../enter';
import type { V3StepProps } from '../step-props';

const KIND_KEY: Partial<Record<DayType, Key>> = {
  strength: 'pages.program.kindStrength',
  mobility: 'pages.program.kindMobility',
  balance: 'pages.program.kindBalance',
  recovery: 'pages.program.kindRecovery',
  test: 'testday.intro.title',
};

const GOAL_KEY = {
  mornings: 'story.goals.mornings',
  walk: 'story.goals.walk',
  shift: 'story.goals.shift',
  runs: 'story.goals.runs',
  shoes: 'story.goals.shoes',
  evenings: 'story.goals.evenings',
} as const satisfies Record<string, Key>;

/**
 * Screen `plan-reveal`: her week. Fitbit's plan screen, which says in a
 * paragraph what the week is and why, over a card of what is in it: the goal
 * she gave in her own words, the plan engine's own line for a first week, the
 * seven days as the plan really has them (kind, minutes, Day 1 ticked), and
 * the promise that makes the day after tomorrow worth opening the app: the
 * morning first-steps routine is free, every morning. The button is the
 * engine's `next` on the last step: it starts her plan and opens Home.
 */
export function PlanRevealStep({ answers, next, busy }: V3StepProps) {
  const t = useT();
  const language = useLanguage();
  usePlanVersion();
  useLogsVersion();
  useV3ScreenTint('mint');
  const week = weekPlan();
  const lead = leadGoal(listOf(answers.goals)) as keyof typeof GOAL_KEY;
  const goal = t(GOAL_KEY[lead] ?? GOAL_KEY.walk);
  const done = answers['first-session'] === 'done';
  const days = week.days.filter((day) => day.type !== 'rest');
  const weekday = new Intl.DateTimeFormat(language, { weekday: 'long' });

  return (
    <V3Body masked contentStyle={styles.content} footer={<V3Button label={t('firstRun.week.cta')} onPress={() => next()} loading={busy} />}>
      <V3Enter style={styles.head}>
        <View style={styles.chip}>
          <FluentIcon name={done ? 'check' : 'sparkles'} size={20} />
          <Text style={styles.chipText} maxFontSizeMultiplier={v3MaxScale.chrome}>
            {done ? t('firstRun.week.chipDone') : t('firstRun.week.chipReady')}
          </Text>
        </View>
        <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={v3MaxScale.title}>
          {t('firstRun.week.title')}
        </Text>
        <Text style={styles.explain} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('firstRun.week.explain', { goal })}
        </Text>
      </V3Enter>

      <V3Enter delay={80} style={styles.card}>
        <Text style={styles.cardTitle} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('firstRun.week.listTitle')}
        </Text>
        {days.map((day, i) => {
          const finished = planSessionDone(day.date);
          const kind = KIND_KEY[day.type];
          return (
            <View key={day.date} style={[styles.row, i > 0 && styles.rowLine]}>
              <View style={[styles.dot, finished && styles.dotDone]}>
                {finished && <HugeiconsIcon icon={Tick02Icon} size={16} color={v3Palette.onViolet} strokeWidth={3} />}
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle} maxFontSizeMultiplier={v3MaxScale.body}>
                  {weekday.format(new Date(day.date + 'T12:00:00'))}
                </Text>
                <Text style={styles.rowSub} maxFontSizeMultiplier={v3MaxScale.body}>
                  {[kind != null ? t(kind) : null, t('quick.minutes', { count: day.minutes })].filter(Boolean).join(' · ')}
                </Text>
              </View>
            </View>
          );
        })}
        <Text style={styles.why} maxFontSizeMultiplier={v3MaxScale.body}>
          {t('pages.week.rationale.first')}
        </Text>
      </V3Enter>

      <V3Enter delay={160} style={[styles.card, styles.free]}>
        <FluentIcon name="sunrise" size={32} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('firstRun.week.freeTitle')}
          </Text>
          <Text style={styles.rowSub} maxFontSizeMultiplier={v3MaxScale.body}>
            {t('firstRun.week.freeBody')}
          </Text>
        </View>
      </V3Enter>

      <Text style={styles.fine} maxFontSizeMultiplier={v3MaxScale.body}>
        {t('firstRun.week.fine')}
      </Text>
    </V3Body>
  );
}

const styles = StyleSheet.create({
  content: { gap: v3Space.lg, paddingTop: v3Space.xs },
  head: { gap: v3Space.sm },
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: v3Space.sm - 2,
    height: 32,
    paddingHorizontal: v3Space.md,
    borderRadius: v3Radius.pill,
    backgroundColor: v3Palette.surface,
  },
  chipText: { ...v3Type.label, color: v3Palette.ink },
  title: { ...v3Type.display, color: v3Palette.ink },
  explain: { ...v3Type.body, color: v3Palette.ink },
  card: { gap: 0, padding: v3Space.lg, borderRadius: v3Radius.card, borderCurve: 'continuous', backgroundColor: v3Palette.surface, boxShadow: v3Shadow.small },
  cardTitle: { ...v3Type.bodyStrong, color: v3Palette.ink, paddingBottom: v3Space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: v3Space.md, paddingVertical: v3Space.sm + 2 },
  rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: v3Palette.line },
  dot: { width: 28, height: 28, borderRadius: 14, backgroundColor: v3Palette.track, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: v3Palette.violet },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { ...v3Type.label, color: v3Palette.ink },
  rowSub: { ...v3Type.caption, color: v3Palette.inkMuted },
  why: { ...v3Type.caption, color: v3Palette.inkMuted, paddingTop: v3Space.sm + 2 },
  free: { flexDirection: 'row', alignItems: 'center', gap: v3Space.md },
  fine: { ...v3Type.caption, color: v3Palette.inkMuted, paddingHorizontal: v3Space.xs },
});
