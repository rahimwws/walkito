import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { GOAL_SPECS, type GoalType } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT, type Key, type Translate } from '@/shared/lib/i18n';
import { requestProgram } from '@/shared/lib/program';
import { Action } from '@/shared/ui/dawn';

import { formatDateKey, formatNumber, formatSigned } from '../model/format';
import type { StrengthKey, StrengthTrend } from '../model/progress-data';
import { Meta, NUMBER_SCALE, Rule, useLargeText } from './kit';

/** Each test's goal and words. */
const META: Record<StrengthKey, { goal: GoalType; name: Key; explain: Key; reps: boolean }> = {
  calf: { goal: 'calf_raises', name: 'progress.calfName', explain: 'testday.results.explain.calf_raises', reps: true },
  balance: { goal: 'balance', name: 'progress.balanceName', explain: 'testday.results.explain.balance', reps: false },
  arch: { goal: 'arch_hold', name: 'progress.archName', explain: 'testday.results.explain.arch_hold', reps: false },
};

/** Tests listed when a row opens: the last four, as the results do. */
const SHOWN = 4;

function changeOf(trend: StrengthTrend, t: Translate, language: string): string {
  if (trend.latest == null) return t('progress.strengthNoTest');
  if (trend.delta == null) return t('progress.baseline');
  if (trend.delta === 0) return t('progress.noChange');
  const delta = formatSigned(trend.delta, language);
  return META[trend.key].reps
    ? t('progress.repsDelta', { count: Math.abs(trend.delta), delta })
    : t('progress.secondsDelta', { delta });
}

function daysUntil(from: string, to: string): number {
  const at = (key: string) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

/**
 * The Foot Check over time as rows, one per test: its name, what changed since
 * the baseline (the first test), and the latest figure. A row opens to the
 * tests so far. Then the next test. Before the first test, one sentence and
 * the next test's date: nothing is drawn for a result nobody has.
 */
export function FootCheckRows({
  trends,
  nextTest,
  today,
}: {
  trends: readonly StrengthTrend[];
  nextTest: string | null;
  today: string;
}) {
  const t = useT();
  const [open, setOpen] = useState<StrengthKey | null>(null);
  const tested = trends.some((trend) => trend.latest != null);

  const toggle = (key: StrengthKey) => {
    void Haptics.selectionAsync();
    setOpen((current) => {
      if (current === key) return null;
      track('progress_strength_detail', { test: key });
      return key;
    });
  };

  return (
    <View style={styles.body}>
      {tested ? (
        <View>
          {trends.map((trend, i) => (
            <View key={trend.key}>
              {i > 0 && <Rule />}
              <TestRow trend={trend} open={open === trend.key} onToggle={() => toggle(trend.key)} />
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.empty}>{t('progress.strengthEmpty')}</Text>
      )}
      {tested && <Meta>{t('progress.strengthDeltaCaption')}</Meta>}
      {nextTest != null && <NextTest nextTest={nextTest} today={today} />}
    </View>
  );
}

function TestRow({ trend, open, onToggle }: { trend: StrengthTrend; open: boolean; onToggle: () => void }) {
  const t = useT();
  const language = useLanguage();
  const large = useLargeText();
  const meta = META[trend.key];
  const goal = GOAL_SPECS[meta.goal].target;
  const name = t(meta.name);
  const latest = trend.latest;
  const unit = meta.reps ? t('progress.repsUnit', { count: latest ?? 0 }) : t('progress.secondsUnit');
  const change = changeOf(trend, t, language);
  const canOpen = trend.values.length > 0;
  const share = (v: number) => Math.max(0, Math.min(1, v / Math.max(1, goal)));
  const shown = trend.values.slice(-SHOWN);
  const dates = trend.dates.slice(-SHOWN);

  return (
    <View>
      <Pressable
        accessibilityRole={canOpen ? 'button' : undefined}
        accessibilityState={canOpen ? { expanded: open } : undefined}
        accessibilityHint={canOpen ? (open ? t('testday.results.hideDetails') : t('testday.results.showDetails')) : undefined}
        accessibilityLabel={t('progress.strengthRowA11y', {
          name,
          value: latest == null ? '–' : formatNumber(latest, language),
          unit,
          change,
        })}
        disabled={!canOpen}
        onPress={onToggle}
        style={({ pressed }) => [styles.row, large && styles.rowStacked, pressed && styles.pressed]}>
        <View style={styles.rowText}>
          <Text style={styles.name}>{name}</Text>
          <Meta>{change}</Meta>
        </View>
        <View style={styles.value}>
          <Text style={styles.figure} maxFontSizeMultiplier={NUMBER_SCALE}>
            {latest == null ? '–' : formatNumber(latest, language)}
            {latest != null && <Text style={styles.unit}>{' ' + unit}</Text>}
          </Text>
          {canOpen && (
            <View style={open && styles.chevronOpen}>
              <HugeiconsIcon icon={ArrowDown01Icon} size={20} color={colors.text3} strokeWidth={2} />
            </View>
          )}
        </View>
      </Pressable>

      {open && (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(140)} style={styles.details}>
          {shown.map((value, i) => {
            const last = i === shown.length - 1;
            return (
              <View key={dates[i] + i} style={styles.history}>
                <Text style={styles.historyDate}>{formatDateKey(dates[i] ?? '', language, 'dayMonth')}</Text>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${share(value) * 100}%`, opacity: last ? 1 : 0.4 }]} />
                </View>
                <Text style={[styles.historyValue, last && styles.historyLast]} maxFontSizeMultiplier={NUMBER_SCALE}>
                  {formatNumber(value, language)}
                </Text>
              </View>
            );
          })}
          <Meta>
            {t('progress.goalLine', {
              value: formatNumber(goal, language, 0),
              unit: meta.reps ? t('progress.repsUnit', { count: goal }) : t('progress.secondsUnit'),
            })}
          </Meta>
          <Text style={styles.explain}>{t(meta.explain)}</Text>
        </Animated.View>
      )}
    </View>
  );
}

/** The next test: the date, how far off it is, and on its day the start. */
function NextTest({ nextTest, today }: { nextTest: string; today: string }) {
  const t = useT();
  const language = useLanguage();
  const due = nextTest <= today;
  const days = daysUntil(today, nextTest);

  return (
    <View style={styles.next}>
      <Meta>{t('progress.nextTestLabel')}</Meta>
      <Text style={styles.nextTitle} maxFontSizeMultiplier={NUMBER_SCALE}>
        {due ? t('progress.nextTestToday') : formatDateKey(nextTest, language, 'dayMonth')}
      </Text>
      {!due && days > 0 && <Meta>{t('progress.nextTestIn', { count: days })}</Meta>}
      {due && (
        <Action
          label={t('progress.startTest')}
          play
          onPress={() => {
            track('progress_test_started');
            requestProgram({ kind: 'test' });
          }}
          style={styles.start}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  empty: { ...fonts.regular(17), color: colors.text2 },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68, paddingVertical: 12 },
  rowStacked: { flexDirection: 'column', alignItems: 'flex-start', gap: 6 },
  rowText: { flex: 1, gap: 2 },
  name: { ...fonts.semibold(19), color: colors.text },
  value: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  figure: { ...fonts.bold(28, -0.5), color: colors.text, fontVariant: ['tabular-nums'] },
  unit: { ...fonts.regular(15), color: colors.text2 },
  chevronOpen: { transform: [{ rotate: '180deg' }] },
  details: { gap: 12, paddingBottom: 16 },
  history: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  historyDate: { ...fonts.regular(17), color: colors.text2, minWidth: 72 },
  track: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.separator, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.accent },
  historyValue: { ...fonts.semibold(19), color: colors.text2, minWidth: 40, textAlign: 'right', fontVariant: ['tabular-nums'] },
  historyLast: { color: colors.text },
  explain: { ...fonts.regular(17), color: colors.text2 },
  next: { gap: 4, paddingTop: 8 },
  nextTitle: { ...fonts.bold(22, -0.45), color: colors.text },
  start: { marginTop: 10 },
});
