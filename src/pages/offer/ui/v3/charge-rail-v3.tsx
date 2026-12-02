import CreditCardIcon from '@hugeicons/core-free-icons/CreditCardIcon';
import Infinity01Icon from '@hugeicons/core-free-icons/Infinity01Icon';
import Notification03Icon from '@hugeicons/core-free-icons/Notification03Icon';
import RefreshIcon from '@hugeicons/core-free-icons/RefreshIcon';
import SquareUnlock02Icon from '@hugeicons/core-free-icons/SquareUnlock02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Fragment, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { useLanguage, useT } from '@/shared/lib/i18n';

import type { RailIconV3, RailStopV3 } from '../../model/rail-v3';
import { pw, pwRadius, pwScale, pwSize, pwType } from './look-v3';

const GLYPHS = {
  unlock: SquareUnlock02Icon,
  reminder: Notification03Icon,
  card: CreditCardIcon,
  renew: RefreshIcon,
  forever: Infinity01Icon,
} as const satisfies Record<RailIconV3, unknown>;

export type ChargeRailV3Props = {
  /** The chosen plan's stops. Empty while the store has not answered: the card draws skeleton rows. */
  stops: readonly RailStopV3[];
  /** The card's height, set once for the longest rail any plan on the page has (`railHeightV3`). */
  height: number;
  /** The lines grow once, as the rail arrives; never again. */
  grow: boolean;
};

/**
 * What she pays, and when (spec E4): the chosen plan's dates, one under
 * another, each with its glyph in a soft disc and a line down to the next.
 * The card's height does not change with the plan, so choosing another never
 * moves the cards under her finger: fewer stops spread top to bottom, one
 * stop is centred. One accessibility element, read as its title and then
 * each stop as "date, text".
 */
export function ChargeRailV3({ stops, height, grow }: ChargeRailV3Props) {
  const t = useT();
  const language = useLanguage();
  const day = new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric' });
  const dayInYear = new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric', year: 'numeric' });
  const thisYear = new Date().getFullYear();
  const dateOf = (stop: RailStopV3, i: number) =>
    i === 0 ? t('offer.timeline.today') : (new Date(stop.at).getFullYear() === thisYear ? day : dayInYear).format(new Date(stop.at));

  const loading = stops.length === 0;
  const free = stops.some((stop) => stop.icon === 'unlock');
  const label = loading
    ? undefined
    : [t(free ? 'offer3.rail.title' : 'offer3.rail.titleIntro'), ...stops.map((stop, i) => dateOf(stop, i) + ', ' + stop.text)].join('. ');

  return (
    <View
      accessible={!loading}
      accessibilityLabel={label}
      accessibilityElementsHidden={loading}
      importantForAccessibility={loading ? 'no-hide-descendants' : 'yes'}
      style={[styles.card, { minHeight: height }]}>
      {loading ? (
        <View style={styles.stops}>
          {[0, 1, 2].map((i) => (
            <Fragment key={i}>
              {i > 0 && <View style={styles.link} />}
              <View style={styles.row}>
                <View style={[styles.disc, styles.skeletonDisc]} />
                <View style={styles.words}>
                  <View style={[styles.bar, { width: 120 }]} />
                  <View style={[styles.bar, { width: 180 }]} />
                </View>
              </View>
            </Fragment>
          ))}
        </View>
      ) : (
        <Animated.View
          key={stops.map((stop) => stop.icon + stop.at).join()}
          entering={FadeIn.duration(160).reduceMotion(ReduceMotion.System)}
          style={[styles.stops, stops.length === 1 && styles.centred]}>
          {stops.map((stop, i) => (
            <Fragment key={i}>
              {i > 0 && <Link index={i - 1} grow={grow} />}
              <View style={styles.row}>
                <View style={styles.disc}>
                  <HugeiconsIcon icon={GLYPHS[stop.icon]} size={20} color={pw.violet} strokeWidth={2} />
                </View>
                <View style={styles.words}>
                  <Text style={styles.when} numberOfLines={1} maxFontSizeMultiplier={pwScale.text}>
                    {dateOf(stop, i)}
                  </Text>
                  <Text style={styles.what} maxFontSizeMultiplier={pwScale.text}>
                    {stop.text}
                  </Text>
                </View>
              </View>
            </Fragment>
          ))}
        </Animated.View>
      )}
    </View>
  );
}

/** The line from one disc down to the next: it grows from the top in 200 ms the one time the rail arrives. */
function Link({ index, grow }: { index: number; grow: boolean }) {
  const reduceMotion = useReducedMotion();
  const drawn = useSharedValue(grow && !reduceMotion ? 0 : 1);
  useEffect(() => {
    if (!grow || reduceMotion) return;
    drawn.value = withDelay(120 + index * 160, withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.Never }));
  }, [grow, reduceMotion, index, drawn]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: drawn.value }] }));
  return (
    <View style={styles.link}>
      <Animated.View style={[styles.line, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: pwRadius.card,
    borderCurve: 'continuous',
    backgroundColor: pw.card,
  },
  stops: { flex: 1 },
  centred: { justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: pwSize.rowHeight },
  disc: { width: pwSize.disc, height: pwSize.disc, borderRadius: pwSize.disc / 2, backgroundColor: pw.violetSoft, alignItems: 'center', justifyContent: 'center' },
  skeletonDisc: { backgroundColor: pw.track },
  words: { flex: 1 },
  when: { ...pwType.railWhen, color: pw.ink },
  what: { ...pwType.railText, color: pw.inkSoft },
  bar: { height: 14, borderRadius: 7, backgroundColor: pw.track, marginVertical: 3 },
  /** Between two discs: at least the 6 the rows are apart, more when there are fewer stops. */
  link: { flexGrow: 1, minHeight: pwSize.rowGap, marginVertical: -3, width: pwSize.disc, alignItems: 'center' },
  line: { width: 2, flex: 1, backgroundColor: pw.railLine, transformOrigin: 'top' },
});
