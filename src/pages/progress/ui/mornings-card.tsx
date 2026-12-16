import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { colors, fonts } from '@/shared/config';
import { useLanguage, useT, type Key } from '@/shared/lib/i18n';

import { formatDateKey, formatNumber, formatSigned } from '../model/format';
import {
  CHART_MIN_READINGS,
  RANGE_ORDER,
  painAxis,
  tickIndices,
  type PainBar,
  type PainCounts,
  type PainSummary,
  type RangeKey,
  type Reading,
} from '../model/progress-data';
import { Meta, NUMBER_SCALE, Rule, SLOT_SCALE } from './kit';

const PLOT_HEIGHT = 184;
const AXIS_WIDTH = 44;
const TICKS_HEIGHT = 32;
const PAD = 18;

const RANGE_LABEL = {
  week: 'progress.range7Days',
  month: 'progress.rangeMonth',
  quarter: 'progress.range3Months',
} as const satisfies Record<RangeKey, Key>;

const DELTA_KEY = {
  week: 'progress.deltaWeek',
  month: 'progress.deltaMonth',
  quarter: 'progress.deltaQuarter',
} as const satisfies Record<RangeKey, Key>;

export type MorningsCardProps = {
  range: RangeKey;
  onRange: (range: RangeKey) => void;
  bars: readonly PainBar[];
  summary: PainSummary;
  start: Reading | null;
  /** Every morning with a check-in since the plan began, oldest first. */
  readings: readonly Reading[];
  counts: PainCounts;
};

/**
 * The first steps of the day, the page's one hero. The check-in answers are
 * drawn as they were given: a line that breaks across a morning nobody
 * answered, never bridged, on an axis that says out loud that 0 is no pain
 * and 10 the worst, so lower is easier. Under three mornings there is no
 * line: with none, the empty graph and one plain sentence; with one or two,
 * a stepped timeline of the mornings so far, the next one marked and the
 * rest quiet. Nothing is projected and nothing is filled in.
 */
export function MorningsCard({ range, onRange, bars, summary, start, readings, counts }: MorningsCardProps) {
  const t = useT();
  const total = readings.length;

  return (
    <View style={styles.body}>
      {total > 0 && total < CHART_MIN_READINGS ? (
        <Timeline readings={readings} />
      ) : (
        <>
          <Ranges range={range} onRange={onRange} />
          <Chart range={range} bars={bars} start={start} summary={total > 0 ? summary : null} />
          {total === 0 ? (
            <Text style={styles.emptyBody}>{t('dawnProgress.empty.body')}</Text>
          ) : <View style={styles.counts}>
            {(
              [
                ['progress.painRowNoPain', counts.none],
                ['progress.painRowPain', counts.pain],
                ['progress.painRowNone', counts.unlogged],
              ] as const
            ).map(([key, value], i) => (
              <View key={key}>
                {i > 0 && <Rule />}
                <View accessible accessibilityLabel={t(key) + ': ' + value} style={styles.countRow}>
                  <Text style={styles.countLabel}>{t(key)}</Text>
                  <Text style={styles.countValue} maxFontSizeMultiplier={NUMBER_SCALE}>
                    {value}
                  </Text>
                </View>
              </View>
            ))}
          </View>}
        </>
      )}
      <Text style={styles.scale}>{t('dawnProgress.firstSteps.scale')}</Text>
    </View>
  );
}

function Ranges({ range, onRange }: { range: RangeKey; onRange: (range: RangeKey) => void }) {
  const t = useT();
  return (
    <View style={styles.ranges} accessibilityRole="tablist">
      {RANGE_ORDER.map((key) => {
        const selected = key === range;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => {
              if (selected) return;
              void Haptics.selectionAsync();
              onRange(key);
            }}
            style={({ pressed }) => [styles.range, selected && styles.rangeOn, pressed && styles.pressed]}>
            <Text style={[styles.rangeText, selected && styles.rangeTextOn]} numberOfLines={1} maxFontSizeMultiplier={SLOT_SCALE}>
              {t(RANGE_LABEL[key])}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The average as a large figure and, when there is a span before it, the change. */
function Figures({ range, summary }: { range: RangeKey; summary: PainSummary }) {
  const t = useT();
  const language = useLanguage();
  const average = summary.average;
  const delta = summary.delta;
  return (
    <View style={styles.figures}>
      <View
        accessible
        accessibilityLabel={
          average == null ? t('progress.painNoneInRange') : t('progress.painChartA11y', { value: formatNumber(average, language) })
        }>
        <Meta>{t('dawnProgress.average')}</Meta>
        <Text style={styles.big} maxFontSizeMultiplier={NUMBER_SCALE}>
          {average == null ? '–' : formatNumber(average, language)}
          <Text style={styles.bigUnit}>{t('progress.painOutOf')}</Text>
        </Text>
      </View>
      {delta != null && (
        <Text
          style={[styles.delta, delta < 0 && styles.deltaGood]}
          accessibilityLabel={delta === 0 ? t('progress.deltaSame') : t(DELTA_KEY[range], { delta: formatSigned(delta, language) })}>
          {delta === 0 ? t('progress.deltaSame') : t(DELTA_KEY[range], { delta: formatSigned(delta, language) })}
        </Text>
      )}
    </View>
  );
}

/** Check-in dots on a line that breaks where a morning was not answered. */
function Chart({ range, bars, start, summary }: Pick<MorningsCardProps, 'range' | 'bars' | 'start'> & { summary: PainSummary | null }) {
  const t = useT();
  const language = useLanguage();
  const { fontScale } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [shownRange, setShownRange] = useState(range);
  if (shownRange !== range) {
    setShownRange(range);
    setSelected(null);
  }

  const plotW = Math.max(0, width - AXIS_WIDTH);
  const n = bars.length;
  const slot = n > 0 ? plotW / n : 0;
  const cx = (i: number) => i * slot + slot / 2;
  const axis = painAxis(bars, start?.value ?? null);
  const cy = (v: number) => PAD + ((axis[0] - v) / (axis[0] - axis[2])) * (PLOT_HEIGHT - PAD * 2);
  const latest = bars.findIndex((b) => b.latest);
  const shown = selected ?? latest;
  const marks = tickIndices(n, range);
  const labelWidth = 84 * Math.min(fontScale, SLOT_SCALE);
  const capacity = Math.max(1, Math.floor(plotW / labelWidth));
  const ticks = range === 'week' || capacity >= marks.length
    ? marks
    : Array.from({ length: capacity }, (_, i) => capacity === 1 ? n - 1 : Math.round(i * (n - 1) / (capacity - 1)));

  const dateOf = (bar: PainBar) =>
    bar.from === bar.to
      ? formatDateKey(bar.from, language, 'full')
      : t('progress.tooltipRange', {
          from: formatDateKey(bar.from, language, 'dayMonth'),
          to: formatDateKey(bar.to, language, 'dayMonth'),
        });

  const segments: string[] = [];
  let run = '';
  bars.forEach((bar, i) => {
    if (bar.value == null) {
      if (run) segments.push(run);
      run = '';
      return;
    }
    run += `${run ? 'L' : 'M'}${cx(i).toFixed(1)} ${cy(bar.value).toFixed(1)}`;
  });
  if (run) segments.push(run);

  const pick = (x: number) => {
    if (slot <= 0) return;
    const at = Math.max(0, Math.min(n - 1, Math.floor(x / slot)));
    let best = -1;
    for (let d = 0; d < n; d += 1) {
      for (const j of [at - d, at + d]) {
        if (j >= 0 && j < n && bars[j].value != null) {
          best = j;
          break;
        }
      }
      if (best >= 0) break;
    }
    if (best < 0) return;
    void Haptics.selectionAsync().catch(() => undefined);
    setSelected((current) => (current === best ? null : best));
  };

  const bar = shown >= 0 ? bars[shown] : null;
  const startY = start == null || latest < 0 ? null : cy(start.value);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.chart}>
      {summary != null && (
        <View style={styles.summary}>
          <Figures range={range} summary={summary} />
          {bar != null && bar.value != null && (
            <View style={styles.readout} accessibilityLiveRegion="polite">
              <Meta>{dateOf(bar)}</Meta>
              <Text style={styles.big} maxFontSizeMultiplier={NUMBER_SCALE}>
                {formatNumber(bar.value, language)}
                <Text style={styles.bigUnit}>{t('progress.painOutOf')}</Text>
              </Text>
            </View>
          )}
        </View>
      )}

      {start != null && (
        <View style={styles.baseline} accessible>
          {startY != null && (
            <Svg width={32} height={12}>
              <Line x1={0} x2={32} y1={6} y2={6} stroke={colors.text3} strokeWidth={1.5} strokeDasharray="4 5" />
            </Svg>
          )}
          <Text style={styles.baselineText}>
            {t('dawnProgress.baseline.body', {
              date: formatDateKey(start.date, language, 'dayMonth'),
              value: formatNumber(start.value, language),
            })}
          </Text>
        </View>
      )}

      {width > 0 && (
        <>
          <View style={{ height: PLOT_HEIGHT }}>
            <Svg width={width} height={PLOT_HEIGHT} style={StyleSheet.absoluteFill}>
              {ticks.map((i) => (
                <Line key={`grid-${i}`} x1={cx(i)} x2={cx(i)} y1={PAD} y2={PLOT_HEIGHT - PAD}
                  stroke={colors.separator} strokeWidth={StyleSheet.hairlineWidth} strokeDasharray="2 3" />
              ))}
              {axis.map((value) => (
                <Line
                  key={value}
                  x1={0}
                  x2={plotW}
                  y1={cy(value)}
                  y2={cy(value)}
                  stroke={colors.separator}
                  strokeWidth={StyleSheet.hairlineWidth}
                />
              ))}
              {startY != null && (
                <Line x1={0} x2={plotW} y1={startY} y2={startY} stroke={colors.text3} strokeWidth={1.5} strokeDasharray="4 5" />
              )}
              {segments.map((d) => (
                <Path key={d} d={d} stroke={colors.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
              {bars.map((b, i) =>
                b.value == null ? null : (
                  <Circle
                    key={b.from}
                    cx={cx(i)}
                    cy={cy(b.value)}
                    r={i === shown ? 6 : 3.5}
                    fill={i === shown ? colors.accent : colors.bg}
                    stroke={colors.accent}
                    strokeWidth={2}
                  />
                ),
              )}
            </Svg>
            {axis.map((value) => (
              <View key={value} style={[styles.axis, { top: cy(value) - PAD }]}>
                <Text
                  accessibilityLabel={value === 10 ? t('dawnProgress.axis.worst') : value === 0 ? t('dawnProgress.axis.none') : undefined}
                  maxFontSizeMultiplier={SLOT_SCALE}
                  style={styles.axisValue}>
                  {formatNumber(value, language)}
                </Text>
              </View>
            ))}
            {latest < 0 ? (
              <View style={[styles.empty, { width: plotW }]}>
                <Text style={styles.emptyTitle}>{t(summary == null ? 'dawnProgress.empty.title' : 'progress.painNoneInRange')}</Text>
              </View>
            ) : <Pressable style={StyleSheet.absoluteFill} onPress={(e) => pick(e.nativeEvent.locationX)} accessible={false} />}
          </View>

          <View style={styles.ticks} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {ticks.map((i) => {
              const b = bars[i];
              const label = range === 'week' ? formatDateKey(b.from, language, 'weekday') : formatDateKey(b.from, language, 'dayMonth');
              const w = range === 'week' ? slot : Math.min(labelWidth, plotW);
              return (
                <Text
                  key={b.from}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  maxFontSizeMultiplier={SLOT_SCALE}
                  style={[styles.tick, i === shown && styles.tickOn, { width: w, left: Math.max(0, Math.min(plotW - w, cx(i) - w / 2)) }]}>
                  {label}
                </Text>
              );
            })}
          </View>

          <View
            style={styles.a11yList}
            accessible
            accessibilityLabel={bars
              .map((b) =>
                b.value == null
                  ? t('progress.painBarEmptyA11y', { date: dateOf(b) })
                  : t('progress.painBarA11y', { date: dateOf(b), value: formatNumber(b.value, language) }),
              )
              .join('. ')}
          />
        </>
      )}
    </View>
  );
}

/** One or two mornings: the stepped way to the first line. */
function Timeline({ readings }: { readings: readonly Reading[] }) {
  const t = useT();
  const language = useLanguage();
  const toGo = CHART_MIN_READINGS - readings.length;
  return (
    <View style={styles.timeline}>
      <Text
        style={styles.timelineTitle}
        accessibilityLabel={t('progress.painToGoSteps', { done: readings.length, total: CHART_MIN_READINGS })}>
        {t('progress.painToGo', { count: toGo })}
      </Text>
      {Array.from({ length: CHART_MIN_READINGS }, (_, i) => {
        const reading = readings[i];
        const current = i === readings.length;
        const last = i === CHART_MIN_READINGS - 1;
        return (
          <View key={i} style={styles.step}>
            <View style={styles.markerColumn} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View style={[styles.marker, reading != null && styles.markerDone, current && styles.markerNow]} />
              {!last && <View style={[styles.stem, reading != null && styles.stemDone]} />}
            </View>
            <View style={styles.stepText} accessible>
              {reading != null ? (
                <>
                  <Text style={styles.stepTitle}>
                    {t(i === 0 ? 'dawnProgress.baseline.body' : 'progress.painBarA11y', {
                      date: formatDateKey(reading.date, language, 'full'),
                      value: formatNumber(reading.value, language),
                    })}
                  </Text>
                </>
              ) : (
                <Text style={[styles.stepTitle, !current && styles.stepMuted]}>
                  {current ? t('dawnProgress.empty.next') : t('dawnProgress.empty.later', { n: i + 1 })}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  pressed: { opacity: 0.6 },
  ranges: { flexDirection: 'row', padding: 3, backgroundColor: colors.surface2, borderRadius: 24 },
  range: { minHeight: 36, alignItems: 'center', justifyContent: 'center', flex: 1, paddingHorizontal: 4, borderRadius: 21 },
  rangeOn: { backgroundColor: colors.surface, boxShadow: '0 1px 4px rgba(0,0,0,0.12)' },
  rangeText: { ...fonts.medium(17), color: colors.text2, textAlign: 'center' },
  rangeTextOn: { ...fonts.semibold(17), color: colors.text },
  summary: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 8 },
  figures: { gap: 6, flexGrow: 1, flexBasis: 140 },
  big: { ...fonts.bold(36, -0.85), color: colors.text, fontVariant: ['tabular-nums'] },
  bigUnit: { ...fonts.regular(22), color: colors.text2 },
  delta: { ...fonts.medium(17), color: colors.text2 },
  deltaGood: { color: colors.good },
  chart: { gap: 8 },
  baseline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  baselineText: { ...fonts.medium(17), color: colors.text2, flex: 1, fontVariant: ['tabular-nums'] },
  readout: { flexGrow: 1, flexBasis: 140 },
  axis: { position: 'absolute', right: 0, height: PAD * 2, justifyContent: 'center' },
  axisValue: { ...fonts.medium(17), color: colors.text2 },
  scale: { ...fonts.regular(17), color: colors.text2 },
  ticks: { height: TICKS_HEIGHT },
  tick: { ...fonts.regular(17), color: colors.text2, position: 'absolute', textAlign: 'center' },
  tickOn: { ...fonts.semibold(17), color: colors.text },
  a11yList: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  counts: { marginTop: 4 },
  countRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  countLabel: { ...fonts.regular(17), color: colors.text, flexShrink: 1 },
  countValue: { ...fonts.semibold(19), color: colors.text, fontVariant: ['tabular-nums'] },
  empty: { height: PLOT_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { ...fonts.semibold(17, -0.2), color: colors.text2, textAlign: 'center', backgroundColor: colors.bg, padding: 8 },
  emptyBody: { ...fonts.regular(17), color: colors.text2 },
  timeline: { gap: 0 },
  timelineTitle: { ...fonts.semibold(17), color: colors.text, marginBottom: 14 },
  step: { flexDirection: 'row', gap: 16, minHeight: 64 },
  markerColumn: { width: 20, alignItems: 'center' },
  marker: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.separator, marginTop: 3 },
  markerDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  markerNow: { borderColor: colors.accent },
  stem: { flex: 1, width: 2, backgroundColor: colors.separator, marginVertical: 4 },
  stemDone: { backgroundColor: colors.accent },
  stepText: { flex: 1, gap: 2, paddingBottom: 18 },
  stepTitle: { ...fonts.semibold(17), color: colors.text },
  stepMuted: { ...fonts.regular(17), color: colors.text3 },
});
