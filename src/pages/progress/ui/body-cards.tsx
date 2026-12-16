import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { healthCache, useHealthSignals } from '@/entities/health';
import { addDays, todayKey } from '@/entities/program';
import { bitepal, colors, fonts } from '@/shared/config';
import { useLanguage, useT, type Language } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';

import { grouped } from '../lib/grouped';
import { PATTERN_LEARN_DAYS, patternsFrom, type Pattern } from '../model/patterns';
import type { Reading } from '../model/progress-data';
import { SHOE_AGES, SHOES_SOON_KM, clearShoes, setShoesAge, shoeKm, shoeState, useShoesSince } from '../model/shoes';
import { Meta, NUMBER_SCALE, Rule, Section } from './kit';

/** A figure to one decimal place where it has one, in the language's mark. */
function decimal(value: number, language: Language): string {
  const rounded = Math.round(value * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return language === 'en' ? text : text.replace('.', ',');
}

// ── What your days say ────────────────────────────────────────────────────

/**
 * Patterns in this person's own days: what tends to come before a harder
 * morning. Learning until there are two weeks of mornings to compare; then
 * what stands out or, honestly, that nothing does.
 */
export function PatternsCard({ readings }: { readings: readonly Reading[] }) {
  const t = useT();
  const language = useLanguage();
  const signals = useHealthSignals();
  const byDate = new Map(readings.map(({ date, value }) => [date, value]));
  const { found, pairedDays } = patternsFrom({
    days: healthCache().days,
    painOn: (date) => byDate.get(date) ?? null,
    nextDate: (date) => addDays(date, 1),
    onFeetThreshold: signals.onFeetThreshold,
  });
  if (pairedDays === 0 && found.length === 0) return null;

  const line = (pattern: Pattern): string => {
    switch (pattern.id) {
      case 'on-feet':
        return t('progress.patterns.onFeet', { limit: decimal(pattern.limit, language) });
      case 'short-sleep':
        return t('progress.patterns.shortSleep', { gap: decimal(pattern.gap, language) });
      case 'workout':
        return pattern.gap > 0
          ? t('progress.patterns.workoutHarder', { gap: decimal(pattern.gap, language) })
          : t('progress.patterns.workoutEasier', { gap: decimal(-pattern.gap, language) });
      case 'big-steps':
        return t('progress.patterns.bigSteps', { gap: decimal(pattern.gap, language) });
    }
  };

  const lines =
    found.length > 0
      ? found.map((pattern) => ({ id: pattern.id as string, text: line(pattern) }))
      : [
          {
            id: 'none',
            text:
              pairedDays < PATTERN_LEARN_DAYS
                ? t(Platform.OS === 'android' ? 'progress.patterns.learningAndroid' : 'progress.patterns.learning', {
                    count: pairedDays,
                    need: PATTERN_LEARN_DAYS,
                  })
                : t('progress.patterns.none'),
          },
        ];

  return (
    <ReplayMask>
      <Section title={t('progress.patterns.title')}>
        <View>
          {lines.map((item, i) => (
            <View key={item.id}>
              {i > 0 && <Rule />}
              <Text style={styles.item}>{item.text}</Text>
            </View>
          ))}
        </View>
        <Meta>{t('progress.patterns.note')}</Meta>
      </Section>
    </ReplayMask>
  );
}

// ── How you walk ──────────────────────────────────────────────────────────

const GAIT_DAYS = 14;
const GAIT_BARS = 56;

/** The last two weeks of step length, oldest first. */
function stepLengths(): (number | null)[] {
  const byDate = new Map(healthCache().days.map((d) => [d.date, d]));
  const today = todayKey();
  return Array.from({ length: GAIT_DAYS }, (_, i) => byDate.get(addDays(today, i - GAIT_DAYS + 1))?.stepLengthCm ?? null);
}

/** Whether the gait section has anything to draw: three days of step length. */
export function hasGaitData(): boolean {
  return stepLengths().filter((v) => v != null).length >= 3;
}

/**
 * Step length over two weeks against the person's usual: this week's step as
 * the big number, two weeks of thin bars with the usual as a line, said in
 * words, and running form for a runner with a watch.
 */
export function GaitCard() {
  const t = useT();
  const language = useLanguage();
  const signals = useHealthSignals();
  const values = stepLengths();
  const known = values.filter((v): v is number => v != null);
  if (known.length < 3) return null;

  const baseline = signals.stepLengthBaseline;
  const top = Math.max(...known, baseline ?? 0) * 1.05;
  const bottom = Math.min(...known, baseline ?? Infinity) * 0.85;
  const word =
    signals.stepLengthTrend === 'shorter'
      ? t('progress.gait.shorter')
      : signals.stepLengthTrend === 'longer'
        ? t('progress.gait.longer')
        : signals.stepLengthTrend === 'stable'
          ? t('progress.gait.stable')
          : t('progress.gait.learning');

  return (
    <ReplayMask>
      <Section title={t('progress.gait.title')}>
        {signals.stepLengthWeek != null && (
          <Text style={styles.big} maxFontSizeMultiplier={NUMBER_SCALE}>
            {t('progress.gait.cm', { value: Math.round(signals.stepLengthWeek) })}
          </Text>
        )}
        <View style={styles.bars} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {baseline != null && (
            <View style={[styles.guide, { bottom: ((baseline - bottom) / (top - bottom)) * GAIT_BARS }]} />
          )}
          {values.map((value, i) => (
            <View key={i} style={styles.barColumn}>
              <View
                style={[
                  styles.bar,
                  value == null
                    ? styles.stub
                    : {
                        height: Math.max(4, ((value - bottom) / (top - bottom)) * GAIT_BARS),
                        backgroundColor: i === values.length - 1 ? colors.accent : colors.text3,
                        opacity: i === values.length - 1 ? 1 : 0.55,
                      },
                ]}
              />
            </View>
          ))}
        </View>
        <Text style={styles.sentence}>{word}</Text>
        {(signals.runContactMsWeek != null || signals.runStrideMWeek != null) && (
          <View style={styles.run}>
            {signals.runContactMsWeek != null && (
              <Meta>{t('progress.gait.contact', { value: Math.round(signals.runContactMsWeek) })}</Meta>
            )}
            {signals.runStrideMWeek != null && (
              <Meta>{t('progress.gait.stride', { value: decimal(signals.runStrideMWeek, language) })}</Meta>
            )}
          </View>
        )}
        <Meta>{t('progress.gait.note')}</Meta>
      </Section>
    </ReplayMask>
  );
}

// ── Your shoes ────────────────────────────────────────────────────────────

/**
 * The current pair's kilometres, from Health's walking and running distance
 * since the person said they got them. Asked once, as rows to pick from;
 * changeable any time.
 */
export function ShoesCard() {
  const t = useT();
  const language = useLanguage();
  const since = useShoesSince();
  useHealthSignals();
  const today = todayKey();
  const km = since == null ? null : shoeKm(healthCache().days, since, today);
  const ageLabel = (months: number) =>
    months <= 0
      ? t('progress.shoes.thisMonth')
      : months >= 12
        ? t('progress.shoes.yearPlus')
        : t('progress.shoes.monthsAgo', { count: months });

  if (since == null) {
    return (
      <Section title={t('progress.shoes.title')}>
        <Text style={styles.question}>{t('progress.shoes.ask')}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('progress.shoes.ask')}>
          {SHOE_AGES.map((age, i) => (
            <View key={age}>
              {i > 0 && <Rule />}
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: false }}
                onPress={() => {
                  void Haptics.selectionAsync();
                  setShoesAge(age);
                }}
                style={({ pressed }) => [styles.age, pressed && styles.pressed]}>
                <View style={styles.radio} />
                <Text style={styles.ageText}>{ageLabel(age)}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </Section>
    );
  }

  const state = km == null ? null : shoeState(km);
  const [year, month] = today.split('-').map(Number);
  const [startYear, startMonth] = since.split('-').map(Number);
  const age = (year - startYear) * 12 + month - startMonth;
  return (
    <Section
      title={t('progress.shoes.title')}
      aside={
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => {
            void Haptics.selectionAsync();
            clearShoes();
          }}
          style={({ pressed }) => [styles.change, pressed && styles.pressed]}>
          <Text style={styles.changeText}>{t('progress.shoes.change')}</Text>
        </Pressable>
      }>
      <View style={styles.age} accessible accessibilityRole="radio" accessibilityState={{ checked: true }}>
        <View style={[styles.radio, styles.radioSelected]}>
          <View style={styles.dot} />
        </View>
        <Text style={styles.ageText}>{ageLabel(age)}</Text>
      </View>
      {km != null && (
        <Text style={styles.big} maxFontSizeMultiplier={NUMBER_SCALE}>
          {t('progress.shoes.km', { value: grouped(Math.round(km), language) })}
        </Text>
      )}
      <Text style={styles.sentence}>
        {km == null
          ? Platform.OS === 'android'
            ? t('progress.shoes.noDistanceAndroid')
            : t('progress.shoes.noDistanceIos')
          : state === 'due'
            ? t('progress.shoes.due')
            : state === 'soon'
              ? t('progress.shoes.soon')
              : t('progress.shoes.fresh', { value: Math.round(Math.max(0, SHOES_SOON_KM - km)) })}
      </Text>
    </Section>
  );
}

const styles = StyleSheet.create({
  item: { ...fonts.regular(17), color: colors.text, paddingVertical: 14 },
  big: { ...fonts.bold(40, -1), color: colors.text },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: GAIT_BARS, gap: 4 },
  barColumn: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', maxWidth: 10, borderRadius: 5 },
  stub: { height: 4, backgroundColor: bitepal.track },
  guide: { position: 'absolute', left: 0, right: 0, height: 1.5, backgroundColor: colors.separator },
  sentence: { ...fonts.regular(17), color: colors.text },
  run: { gap: 4 },
  question: { ...fonts.regular(17), color: colors.text },
  age: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  ageText: { ...fonts.regular(17), color: colors.text, flex: 1 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.text3, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.accent },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.accent },
  pressed: { opacity: 0.6 },
  change: { minHeight: 44, justifyContent: 'center' },
  changeText: { ...fonts.semibold(17), color: colors.accent },
});
