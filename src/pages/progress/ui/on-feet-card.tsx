import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import {
  ON_FEET_WEEK_MIN_DAYS,
  healthCache,
  onFeetWeek,
  useHealthSignals,
  type OnFeetWeek,
} from '@/entities/health';
import { todayKey } from '@/entities/program';
import { usePerson } from '@/entities/programme';
import { ConnectHealthButton, useHealthAccess } from '@/features/connect-health';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { tones } from '@/shared/ui/workout';

import { formatDateKey, formatNumber } from '../model/format';
import { useDevOnFeetWeek } from '../model/on-feet-dev';
import { showOnFeet } from '../model/on-feet-visibility';
import { NUMBER_SCALE, SLOT_SCALE } from './kit';

const BARS_HEIGHT = 112;
const TICKS_HEIGHT = 28;
/** The scale never tops out under this many hours, so a quiet week draws as
 * a quiet week rather than as seven tall bars. */
const SCALE_MIN_HOURS = 8;
const STUB_HEIGHT = 4;

export function OnFeetCard() {
  const t = useT();
  const language = useLanguage();
  const person = usePerson();
  const access = useHealthAccess();
  useHealthSignals();
  const dev = useDevOnFeetWeek();
  if (!showOnFeet(person?.job, access)) return null;
  const offerConnect = __DEV__ && dev != null ? dev === 'connect' : access === 'never';
  const days = healthCache().days;
  const today = todayKey();
  const week = onFeetWeek(days, today);
  const steps = offerConnect ? null : days.find((day) => day.date === today)?.steps ?? null;
  const drawn = !offerConnect && (!__DEV__ || dev == null) && week.readings >= ON_FEET_WEEK_MIN_DAYS;
  const android = Platform.OS === 'android';

  return (
    <ReplayMask>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>{t('progress.onFeet.title')}</Text>
        {drawn ? (
          <Week week={week} steps={steps} />
        ) : (
          <View style={styles.wait}>
            <Text style={styles.body}>
              {offerConnect
                ? android
                  ? t('progress.onFeet.connectAndroid')
                  : t('progress.onFeet.connectIos')
                : t('progress.onFeet.waiting')}
            </Text>
            {steps != null && <Steps value={formatNumber(steps, language, 0)} />}
            {offerConnect && (
              <ConnectHealthButton onResult={(outcome) => track('on_feet_connect_tapped', { outcome })} />
            )}
          </View>
        )}
      </View>
    </ReplayMask>
  );
}

function Steps({ value }: { value: string }) {
  const t = useT();
  const label = t('progress.onFeet.stepsToday');
  return (
    <View style={styles.steps} accessible accessibilityLabel={label + ', ' + value}>
      <Text style={styles.stepsLabel}>{label}</Text>
      <Text style={styles.stepsValue} maxFontSizeMultiplier={NUMBER_SCALE}>
        {value}
      </Text>
    </View>
  );
}

function Week({ week, steps }: { week: OnFeetWeek; steps: number | null }) {
  const t = useT();
  const language = useLanguage();
  const [width, setWidth] = useState(0);
  const whole = (hours: number) => formatNumber(Math.round(hours), language, 0);
  const average = week.average ?? 0;
  const top = Math.max(SCALE_MIN_HOURS, ...week.days.map((day) => day.hours ?? 0));
  const n = week.days.length;
  const slot = width / n;
  const barW = Math.max(3, Math.min(14, slot * 0.36));
  const cx = (i: number) => i * slot + slot / 2;
  const heightOf = (hours: number) => Math.max(barW, (hours / top) * BARS_HEIGHT);
  const averageY = BARS_HEIGHT - (average / top) * BARS_HEIGHT;

  return (
    <>
      <View accessible accessibilityLabel={t('progress.onFeet.average', { hours: whole(average) }) + '. ' + t('progress.onFeet.averageCaption')}>
        <Text style={styles.big} maxFontSizeMultiplier={NUMBER_SCALE}>
          {t('progress.onFeet.average', { hours: whole(average) })}
        </Text>
        <Text style={styles.body}>{t('progress.onFeet.averageCaption')}</Text>
      </View>
      {steps != null && <Steps value={formatNumber(steps, language, 0)} />}

      <View style={styles.chart} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={[styles.tagText, { top: averageY - 12 }]} maxFontSizeMultiplier={SLOT_SCALE}>
          {t('progress.onFeet.avgTag')}
        </Text>
        <View style={styles.plot} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width > 0 && (
            <>
              <View style={styles.bars}>
                <Svg width={width} height={BARS_HEIGHT}>
                  {week.days.map((day, i) => (
                    <Rect key={'t' + day.date} x={cx(i) - barW / 2} y={0} width={barW} height={BARS_HEIGHT} rx={barW / 2} fill={colors.separator} />
                  ))}
                  {week.days.map((day, i) => {
                    const h = day.hours == null || day.hours <= 0 ? STUB_HEIGHT : heightOf(day.hours);
                    return (
                      <Rect
                        key={day.date}
                        x={cx(i) - barW / 2}
                        y={BARS_HEIGHT - h}
                        width={barW}
                        height={h}
                        rx={Math.min(barW, h) / 2}
                        fill={day.today ? colors.accent : colors.text3}
                        fillOpacity={day.today ? 1 : 0.55}
                      />
                    );
                  })}
                  <Line x1={0} x2={width} y1={averageY} y2={averageY} stroke={colors.text3} strokeWidth={1.5} strokeDasharray="4 5" />
                </Svg>
              </View>
              <View style={styles.ticks}>
                {week.days.map((day) => (
                  <Text
                    key={day.date}
                    numberOfLines={1}
                    maxFontSizeMultiplier={SLOT_SCALE}
                    style={[styles.tick, day.today && styles.tickLit]}>
                    {formatDateKey(day.date, language, 'weekday')}
                  </Text>
                ))}
              </View>
            </>
          )}
        </View>
      </View>
      <View
        style={styles.a11yList}
        accessible
        accessibilityLabel={week.days
          .map((day) => {
            const weekday = formatDateKey(day.date, language, 'weekdayName');
            return day.hours == null
              ? t('progress.onFeet.dayEmptyA11y', { weekday })
              : t('progress.onFeet.dayA11y', { weekday, hours: whole(day.hours) });
          })
          .join('. ')}
      />

      {week.busiest != null && week.busiest.hours != null && (
        <Text style={styles.sentence}>
          {t('progress.onFeet.busiest', {
            weekday: formatDateKey(week.busiest.date, language, 'weekdayName'),
            hours: whole(week.busiest.hours),
          })}
        </Text>
      )}
      <Text style={styles.body}>{t('progress.onFeet.note')}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginTop: 12, padding: 16, gap: 10, backgroundColor: tones.glass, borderRadius: 18, borderCurve: 'continuous' },
  title: { ...fonts.semibold(17, -0.35), color: tones.ink },
  body: { ...fonts.regular(17), color: colors.text2 },
  wait: { gap: 14 },
  big: { ...fonts.regular(30, -1), color: tones.ink, fontVariant: ['tabular-nums'] },
  steps: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  stepsLabel: { ...fonts.regular(17), color: colors.text, flexShrink: 1 },
  stepsValue: { ...fonts.semibold(21), color: colors.text, fontVariant: ['tabular-nums'] },
  chart: { flexDirection: 'row', gap: 6, paddingTop: 10, alignItems: 'flex-start' },
  plot: { flex: 1 },
  bars: { height: BARS_HEIGHT },
  tagText: { ...fonts.medium(17), color: tones.muted, lineHeight: 24 },
  ticks: { flexDirection: 'row', height: TICKS_HEIGHT, marginTop: 8 },
  tick: { ...fonts.regular(17), color: colors.text2, flex: 1, textAlign: 'center' },
  tickLit: { ...fonts.semibold(17), color: colors.text },
  a11yList: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  sentence: { ...fonts.regular(17), color: colors.text },
});
