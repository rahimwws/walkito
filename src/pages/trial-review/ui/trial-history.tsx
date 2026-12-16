import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { CHROME_MAX_FONT_SCALE, colors, fonts, radius, space } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';

import { chartPoints, type Reading, type recapOf } from '../model/recap';

const plotX = (percent: number) => `${3 + 0.94 * percent}%`;
const plotY = (percent: number) => `${6 + 0.88 * percent}%`;

function FirstSteps({ readings }: { readings: readonly Reading[] }) {
  const t = useT();
  const language = useLanguage();
  const date = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' });
  const labels = readings.map(({ at, score }) => t('trialRecap.point', { date: date.format(at), score }));
  const points = chartPoints(readings);

  return (
    <View style={s.chart}>
      <Text accessibilityRole="header" style={s.heading}>{t('dawnProgress.firstSteps.title')}</Text>
      {points.length === 0 ? (
        <Text style={s.detail}>{t('trialRecap.empty')}</Text>
      ) : (
        <>
          <Text style={s.detail}>{t('dawnProgress.axis.none')}</Text>
          {points.length > 1 && (
            <View accessible accessibilityRole="image" accessibilityLabel={labels.join('\n')} style={s.plot}>
              <View style={s.axis}>
                {[10, 5, 0].map((value) => (
                  <Text key={value} style={s.detail} maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>{value}</Text>
                ))}
              </View>
              <View style={s.lines}>
                <Svg width="100%" height="100%">
                  {[0, 50, 100].map((y) => (
                    <Line key={y} x1={0} x2="100%" y1={plotY(y)} y2={plotY(y)} stroke={colors.separator} />
                  ))}
                  {points.map(({ x, y, connected }, i) => connected && (
                    <Line
                      key={i}
                      x1={plotX(points[i - 1].x)}
                      y1={plotY(points[i - 1].y)}
                      x2={plotX(x)}
                      y2={plotY(y)}
                      stroke={colors.accent}
                      strokeWidth={3}
                    />
                  ))}
                  {points.map(({ x, y }, i) => (
                    <Circle key={i} cx={plotX(x)} cy={plotY(y)} r={5} fill={colors.accent} />
                  ))}
                </Svg>
              </View>
            </View>
          )}
          <View style={s.dates}>
            <Text style={s.score}>{labels[0]}</Text>
            {labels.length > 1 && <Text style={s.score}>{labels.at(-1)}</Text>}
          </View>
        </>
      )}
    </View>
  );
}

export function TrialHistory({ stats }: { stats: ReturnType<typeof recapOf> }) {
  const t = useT();
  const language = useLanguage();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 365 || fontScale > 1.15 || stats.minutes >= 10_000;
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  const figures = [
    { label: t('trialRecap.sessions'), value: stats.sessions },
    { label: t('trialRecap.mornings'), value: stats.readings.length },
    { label: t('trialRecap.minutes'), value: stats.minutes },
  ];
  return (
    <>
      <View style={[s.figures, stacked && s.stacked]}>
        {figures.map(({ label, value }) => (
          <View key={label} accessible style={[s.tile, stacked ? s.row : s.column]}>
            <Text style={s.label}>{label}</Text>
            <Text style={s.value} maxFontSizeMultiplier={1.6}>{format.format(value)}</Text>
          </View>
        ))}
      </View>
      <FirstSteps readings={stats.readings} />
    </>
  );
}

const s = StyleSheet.create({
  figures: { flexDirection: 'row', gap: 8 },
  stacked: { flexDirection: 'column' },
  tile: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.card, borderColor: colors.separator, borderWidth: StyleSheet.hairlineWidth },
  column: { flex: 1, flexDirection: 'column-reverse', paddingVertical: 12, justifyContent: 'center', gap: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8, paddingHorizontal: 16 },
  value: { ...fonts.bold(28, -0.5), color: colors.text, fontVariant: ['tabular-nums'] },
  label: { ...fonts.regular(17), color: colors.text2, textAlign: 'center', flexShrink: 1 },
  chart: { gap: 8, padding: 16, backgroundColor: colors.surface, borderRadius: radius.card, borderColor: colors.separator, borderWidth: StyleSheet.hairlineWidth },
  heading: { ...fonts.semibold(19), color: colors.text },
  detail: { ...fonts.regular(17), color: colors.text2 },
  plot: { flexDirection: 'row', height: 112, gap: space.gap },
  axis: { justifyContent: 'space-between', alignItems: 'flex-end' },
  lines: { flex: 1, marginVertical: 6 },
  dates: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  score: { ...fonts.semibold(17), color: colors.text, fontVariant: ['tabular-nums'] },
});
