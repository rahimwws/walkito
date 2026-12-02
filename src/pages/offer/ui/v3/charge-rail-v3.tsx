import { StyleSheet, Text, View } from 'react-native';

import { v3MaxScale, v3Palette, v3Radius, v3Size, v3Space, v3Type } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';

import type { ChargeStop } from '../../model/plans';

const DOT = 12;

/**
 * The chosen plan's first charges with their real dates, one under another:
 * for a free trial, today (nothing to pay), the day the reminder comes and
 * the day of the first payment; for a lower first period, today's payment
 * and the regular price after it (`chargeTimeline`, the same stops the
 * classic rail lays side by side). Down the card rather than across it, so
 * each line can be read at the body size.
 *
 * PROVISIONAL placeholder: the design spec fixes the final rail.
 */
export function ChargeRailV3({ stops }: { stops: readonly ChargeStop[] }) {
  const t = useT();
  const language = useLanguage();
  const day = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric' });
  const dayInYear = new Intl.DateTimeFormat(language, { month: 'short', day: 'numeric', year: 'numeric' });
  const thisYear = new Date(stops[0]?.at ?? 0).getFullYear();
  const dateOf = (at: number) => (new Date(at).getFullYear() === thisYear ? day : dayInYear).format(new Date(at));
  const last = stops.length - 1;
  return (
    <View style={styles.rail}>
      {stops.map((stop, i) => (
        <View key={stop.at} style={styles.stop}>
          <View style={styles.marks}>
            <View style={[styles.dot, i === 0 && styles.dotNow]} />
            {i < last && <View style={styles.line} />}
          </View>
          <View style={[styles.words, i < last && styles.spaced]}>
            <Text style={styles.when} maxFontSizeMultiplier={v3MaxScale.title}>
              {i === 0 ? t('offer.timeline.today') : dateOf(stop.at)}
            </Text>
            <Text style={styles.what} maxFontSizeMultiplier={v3MaxScale.title}>
              {stop.text}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    padding: v3Space.lg,
    borderRadius: v3Radius.tile,
    borderCurve: 'continuous',
    backgroundColor: v3Palette.surface,
  },
  stop: { flexDirection: 'row', gap: v3Space.md },
  // The dot beside the first line of its stop, and the line down to the next.
  marks: { width: DOT, alignItems: 'center', paddingTop: (v3Type.label.lineHeight - DOT) / 2 },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: v3Palette.violetSoft, borderWidth: v3Size.line, borderColor: v3Palette.violet },
  dotNow: { backgroundColor: v3Palette.violet },
  line: { flex: 1, width: v3Size.line, backgroundColor: v3Palette.violetSoft },
  words: { flex: 1 },
  spaced: { paddingBottom: v3Space.md },
  when: { ...v3Type.label, color: v3Palette.ink },
  what: { ...v3Type.caption, color: v3Palette.inkMuted },
});
