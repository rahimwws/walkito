import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { EXERCISES_BY_ID, fromDateKey } from '@/entities/program';
import { colors, fonts, target } from '@/shared/config';
import { useLanguage, useT, type Translate } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';
import { TITLE_SCALE } from '@/widgets/session-player';

import {
  testLine,
  weekLabel,
  weekLine,
  weekTitle,
  type OutcomeView,
  type PathNode,
  type PathTest,
  type PathWeek,
} from '../model/plan-view';
import { GUTTER } from './rhythm';

const COVER = 96;
const RAIL_GAP = 16;

export type PlanPathProps = {
  view: OutcomeView | null;
  primaryGoal: string | null;
  comparison: string | null;
  /** The weeks and the test days between them, from `weekPath`. */
  nodes: readonly PathNode[];
  /** `YYYY-MM-DD`: which test is today's, and how far off the next one is. */
  today: string;
  onPreview: (exerciseId: string) => void;
};

/**
 * The goal and the weeks that work towards it, as plain sections between
 * hairlines: the goal as a heading, then this week and next, each with what
 * it works on, its days and minutes as one muted line and its moves as a
 * rail of two-and-a-bit across, and a line for each test day where it falls.
 * Past next week one line says how the weeks after are made, because that is
 * as far as the plan can truthfully be told: never a plan length, "week N of
 * M" or an end date.
 */
export function PlanPath({ view, primaryGoal, comparison, nodes, today, onPreview }: PlanPathProps) {
  const language = useLanguage();
  const t = useT();
  const dateLabel = (date: string) =>
    new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(fromDateKey(date));
  const headline = primaryGoal ?? [view?.headline.before, view?.headline.lead, view?.headline.after]
    .filter(Boolean)
    .join(' ');

  return (
    // Hidden from session recordings: the list shows where the person is with their tests.
    <View {...REPLAY_MASK}>
      <View style={styles.group}>
        <Text style={styles.label}>{t('pages.plan.goalEyebrow')}</Text>
        <Text accessibilityRole="header" style={styles.goal} maxFontSizeMultiplier={1.7}>
          {headline}
        </Text>
        {primaryGoal == null && view?.current == null && <Text style={styles.meta}>{t('pages.plan.outcome.done')}</Text>}
        {comparison != null && <Text style={styles.body}>{t('pages.plan.compareOn', { date: comparison })}</Text>}
      </View>

      {nodes.map((node) =>
        node.kind === 'test' ? (
          <TestLine key={`test-${node.state}-${node.date}`} test={node} today={today} dateLabel={dateLabel} />
        ) : (
          <WeekSection key={`week-${node.weekStart}`} week={node} dateLabel={dateLabel} onPreview={onPreview} />
        ),
      )}

      <Text style={[styles.meta, styles.after]}>{t('pages.plan.weeks.after')}</Text>
    </View>
  );
}

function moveName(t: Translate, id: string): string {
  const exercise = EXERCISES_BY_ID[id];
  return exercise == null ? id : t(exercise.titleKey);
}

function WeekSection({
  week,
  dateLabel,
  onPreview,
}: {
  week: PathWeek;
  dateLabel: (date: string) => string;
  onPreview: (exerciseId: string) => void;
}) {
  const t = useT();
  const { width } = useWindowDimensions();
  const item = Math.max(COVER, (width - GUTTER * 2 - RAIL_GAP) / 2 - 12);
  const length =
    week.days > 0
      ? week.minutes > 0
        ? `${t('pages.plan.weeks.days', { count: week.days })} · ${t('pages.plan.weeks.minutes', { minutes: week.minutes })}`
        : t('pages.plan.weeks.days', { count: week.days })
      : null;

  return (
    <View style={styles.group}>
      <Text style={[styles.label, week.when === 'this' && styles.now]}>{weekLabel(t, week, dateLabel)}</Text>
      <Text accessibilityRole="header" style={styles.title} maxFontSizeMultiplier={1.7}>
        {weekTitle(t, week)}
      </Text>
      <Text style={styles.body}>{weekLine(t, week.change, (id) => moveName(t, id))}</Text>
      {length != null && <Text style={styles.meta}>{length}</Text>}
      {week.moves.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.rail}
          contentContainerStyle={styles.railContent}>
          {week.moves.map((id) => {
            const name = moveName(t, id);
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityLabel={t('pages.plan.chipPreviewA11y', { name })}
                onPress={() => onPreview(id)}
                style={({ pressed }) => [{ width: item }, pressed && styles.pressed]}>
                <ExerciseThumbnail exerciseId={id} width={item} />
                <Text style={styles.moveName} numberOfLines={3} maxFontSizeMultiplier={TITLE_SCALE}>
                  {name}
                </Text>
                {week.fresh.includes(id) && <Text style={styles.fresh}>{t('pages.plan.weeks.newTag')}</Text>}
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

function TestLine({ test, today, dateLabel }: { test: PathTest; today: string; dateLabel: (date: string) => string }) {
  const t = useT();
  const label = testLine(t, test, today, dateLabel);
  const taken = test.state === 'done';
  return (
    <View
      style={[styles.group, styles.testRow]}
      accessible
      accessibilityLabel={label}
      accessibilityValue={taken ? { text: t('pages.plan.path.done') } : undefined}>
      <Text style={styles.testText} maxFontSizeMultiplier={TITLE_SCALE}>
        {label}
      </Text>
      {taken && (
        <View style={styles.tick}>
          <HugeiconsIcon icon={Tick02Icon} size={16} color={colors.onAccent} strokeWidth={3} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    marginHorizontal: GUTTER,
    paddingVertical: 24,
    gap: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  label: { ...fonts.medium(15), color: colors.text3 },
  now: { color: colors.accent },
  goal: { ...fonts.bold(22, -0.45), color: colors.text },
  title: { ...fonts.bold(22, -0.45), color: colors.text },
  body: { ...fonts.regular(17), color: colors.text },
  meta: { ...fonts.regular(15), color: colors.text2 },
  after: { marginHorizontal: GUTTER, paddingTop: 16 },
  rail: { marginHorizontal: -GUTTER, marginTop: 10 },
  railContent: { paddingHorizontal: GUTTER, gap: RAIL_GAP },
  moveName: { ...fonts.medium(17), color: colors.text, marginTop: 8 },
  fresh: { ...fonts.medium(15), color: colors.accent, marginTop: 2 },
  testRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: target.min },
  testText: { ...fonts.semibold(17), color: colors.text, flex: 1 },
  tick: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.55 },
});
