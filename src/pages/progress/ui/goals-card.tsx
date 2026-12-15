import { StyleSheet, Text, View } from 'react-native';

import { GOAL_LABEL, goalsInOrder, leadGoal, useStory } from '@/entities/profile';
import { GOAL_SPECS, goalProgress, type Goal } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT, type Key } from '@/shared/lib/i18n';

import { formatNumber } from '../model/format';
import { Rule, SLOT_SCALE, Section } from './kit';

const LINE_KEY = {
  pain_free_mornings: 'pages.week.line.pain_free_mornings',
  arch_hold: 'pages.week.line.arch_hold',
  calf_raises: 'pages.week.line.calf_raises',
  balance: 'pages.week.line.balance',
  symmetry: 'pages.week.line.symmetry',
} as const satisfies Record<Goal['type'], Key>;

/**
 * The goals as rows: the name and its figures, a thin line toward the target.
 * One accent for every goal, at every value; nothing judges how far along it is.
 */
export function GoalsList({ goals }: { goals: readonly Goal[] }) {
  const t = useT();
  const chosen = useStory()?.goals ?? [];
  const selected = goalsInOrder(chosen);
  const lead = leadGoal(chosen);
  return (
    <>
      {selected.length > 0 && (
        <Section title={t(selected.length === 1 ? 'pages.plan.goalEyebrow' : 'progress.goalsTitle')}>
          {selected.map(({ goal }) => (
            <Text key={goal} style={goal === lead ? styles.name : styles.secondary}>{t(GOAL_LABEL[goal])}</Text>
          ))}
        </Section>
      )}
      {goals.length > 0 && (
        <Section title={t('dawnProgress.milestones')}>
          <View>
            {goals.map((goal, i) => (
              <View key={goal.type}>
                {i > 0 && <Rule />}
                <GoalRow goal={goal} />
              </View>
            ))}
          </View>
        </Section>
      )}
    </>
  );
}

function GoalRow({ goal }: { goal: Goal }) {
  const t = useT();
  const language = useLanguage();
  const name = t(`pages.week.goal.${goal.type}`);
  if (goal.current == null) {
    return (
      <View accessible style={styles.row}>
        <Text style={styles.name}>{name}</Text>
        {goal.status !== 'active' ? (
          <Text style={styles.reached}>{t('progress.goalReached')}</Text>
        ) : (
          <Text style={styles.line}>
            {t(goal.type === 'pain_free_mornings' ? 'dawnProgress.needMornings' : 'dawnProgress.needTest')}
          </Text>
        )}
      </View>
    );
  }
  const pct = Math.round(goalProgress(goal) * 100);
  const digits = goal.type === 'pain_free_mornings' ? 1 : 0;
  const line = t(LINE_KEY[goal.type], {
    current: formatNumber(goal.current, language, digits),
    target: formatNumber(GOAL_SPECS[goal.type].target, language, 0),
  });

  return (
    <View accessible accessibilityLabel={t('progress.goalA11y', { goal: name, pct }) + '. ' + line} style={styles.row}>
      <View style={styles.head}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.pct} maxFontSizeMultiplier={SLOT_SCALE}>
          {t('progress.goalPercent', { pct })}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(0, Math.min(100, pct))}%` }]} />
      </View>
      <Text style={styles.line}>{line}</Text>
      {goal.status !== 'active' && <Text style={styles.reached}>{t('progress.goalReached')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  secondary: { ...fonts.regular(19), color: colors.text },
  row: { paddingVertical: 16, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  name: { ...fonts.semibold(19), color: colors.text, flexShrink: 1 },
  pct: { ...fonts.semibold(19), color: colors.text, fontVariant: ['tabular-nums'] },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.separator, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.accent },
  line: { ...fonts.regular(17), color: colors.text2 },
  reached: { ...fonts.semibold(17), color: colors.good },
});
