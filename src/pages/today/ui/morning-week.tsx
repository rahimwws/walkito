import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { dateKeyForDay, fromDateKey, type MorningHistory } from '@/entities/program';
import { colors, fonts } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';

import { scoreDate } from '../model/dates';

const HEIGHT = 68;
const x = (i: number) => `${(i + 0.5) * 100 / 7}%` as const;
const y = (value: number) => HEIGHT - 8 - value * (HEIGHT - 16) / 10;

export function MorningWeek({ history }: { history: MorningHistory }) {
  const t = useT();
  const language = useLanguage();
  const { day, week, weekCount, weekMean, first } = history;
  if (weekMean == null) return null;
  const label = t('morningCare.week', {
    recorded: weekCount,
    average: new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(weekMean),
  });
  const details = week.map((value, i) => {
    const date = scoreDate(fromDateKey(dateKeyForDay(day - 6 + i)), language);
    return value == null ? t('progress.painBarEmptyA11y', { date }) : t('progress.painBarA11y', { date, value });
  });
  return (
    <View accessible accessibilityLabel={`${label} ${details.join('. ')}`} style={styles.plot}>
      <Text style={styles.label}>{label}</Text>
      <Svg height={HEIGHT} width="100%">
        {first != null && first.day < day && (
          <Line x1={0} x2="100%" y1={y(first.value)} y2={y(first.value)} stroke={colors.text3} strokeDasharray="3 4" />
        )}
        {week.map((value, i) => {
          const previous = week[i - 1];
          if (value == null || previous == null) return null;
          return (
            <Line key={i} x1={x(i - 1)} x2={x(i)} y1={y(previous)} y2={y(value)} stroke={colors.accent} strokeWidth={2} />
          );
        })}
        {week.map((value, i) => value == null ? null : (
          <Circle
            key={i}
            cx={x(i)}
            cy={y(value)}
            r={i === 6 ? 5 : 3.5}
            fill={i === 6 ? colors.accent : colors.surface2}
            stroke={colors.accent}
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View style={styles.values}>
        {week.map((value, i) => (
          <Text key={i} style={[styles.value, i === 6 && styles.today]} maxFontSizeMultiplier={1.5}>{value}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { gap: 6, paddingVertical: 12, paddingHorizontal: 8, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.surface2 },
  label: { ...fonts.medium(17), color: colors.text, paddingHorizontal: 4, fontVariant: ['tabular-nums'] },
  values: { flexDirection: 'row' },
  value: { flex: 1, ...fonts.regular(17), color: colors.text2, fontVariant: ['tabular-nums'], textAlign: 'center' },
  today: { ...fonts.bold(17), color: colors.text },
});
