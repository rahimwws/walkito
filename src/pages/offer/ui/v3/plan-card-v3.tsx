import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { v3Motion } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';

import type { CardV3 } from '../../model/card-v3';
import { splitHighlight } from '../../model/plans';
import { pw, pwRadius, pwScale, pwSize, pwType } from './look-v3';

export type PlanCardV3Props = {
  card: CardV3;
  /** Over the card's own tag: the comeback price. */
  badge?: string | null;
  selected: boolean;
  /** `loading`: the store has not answered; `missing`: it answered without this plan. Neither can be chosen. */
  state: 'ready' | 'loading' | 'missing';
  /** Text above 1.2: the price phrase moves under the name. */
  stacked: boolean;
  onPress: () => void;
};

const SELECT = { duration: 120, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never } as const;

/**
 * One plan (spec E5): a radio, the name with its tag and note, and the price
 * phrase at the right, whose marked span is the amount billed: the largest
 * figure on the card and the only large one. The phrase is one catalogue
 * string, so each language orders the figure and its unit itself.
 *
 * Chosen, it is the soft violet with a violet border and a ticked mark, all
 * in 120 ms. Until the store answers, and for a plan it does not have, the
 * card is quiet and cannot be pressed.
 */
export function PlanCardV3({ card, badge, selected, state, stacked, onPress }: PlanCardV3Props) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const ready = state === 'ready';
  const lit = selected && ready;

  const on = useSharedValue(lit ? 1 : 0);
  const press = useSharedValue(0);
  useEffect(() => {
    on.value = withTiming(lit ? 1 : 0, SELECT);
  }, [lit, on]);

  const face = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [pw.card, pw.violetSoft]),
    borderColor: interpolateColor(on.value, [0, 1], ['rgba(109,40,217,0)', pw.violet]),
    transform: reduceMotion ? [] : [{ scale: 1 - press.value * 0.03 }],
  }));
  const mark = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [pw.card, pw.violet]),
    borderColor: interpolateColor(on.value, [0, 1], [pw.markRing, pw.violet]),
  }));
  const tick = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ scale: reduceMotion ? 1 : 0.5 + 0.5 * on.value }] }));

  const tag = badge ?? card.tag;
  const runs = card.phrase == null ? [] : splitHighlight(card.phrase);
  const plain = runs.map((run) => run.text.trim()).join(' ');
  const spoken = [card.title, tag, plain, card.note, lit ? t('offer3.card.a11ySelected') : null].filter((part): part is string => part != null && part !== '').join(', ');

  const phrase =
    runs.length === 0 ? (
      <View style={styles.pending} />
    ) : (
      runs.map((run, i) =>
        run.lit ? (
          <Text key={i} style={styles.amount} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={pwScale.numeral}>
            {run.text}
          </Text>
        ) : (
          <Text key={i} style={styles.unit} numberOfLines={1} maxFontSizeMultiplier={pwScale.text}>
            {run.text.trim()}
          </Text>
        ),
      )
    );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={spoken}
      accessibilityState={{ disabled: !ready }}
      disabled={!ready}
      onPressIn={() => {
        press.value = withTiming(1, { duration: 90, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.Never });
      }}
      onPressOut={() => {
        press.value = withSpring(0, { ...v3Motion.spring.press, reduceMotion: ReduceMotion.Never });
      }}
      onPress={onPress}>
      <Animated.View style={[styles.card, !ready && styles.quiet, face]}>
        <Animated.View style={[styles.mark, mark]}>
          <Animated.View style={tick}>
            <HugeiconsIcon icon={Tick02Icon} size={16} color={pw.onViolet} strokeWidth={3} />
          </Animated.View>
        </Animated.View>
        <View style={styles.words}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, !ready && styles.nameQuiet]} maxFontSizeMultiplier={pwScale.text}>
              {card.title}
            </Text>
            {tag != null && tag !== '' && (
              <View style={styles.tag}>
                <Text style={styles.tagText} numberOfLines={1} maxFontSizeMultiplier={pwScale.text}>
                  {tag}
                </Text>
              </View>
            )}
          </View>
          {card.note != null && (
            <Text style={styles.note} maxFontSizeMultiplier={pwScale.text}>
              {card.note}
            </Text>
          )}
          {stacked && <View style={styles.stackedPhrase}>{phrase}</View>}
        </View>
        {!stacked && <View style={styles.phrase}>{phrase}</View>}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: pwSize.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: pwRadius.plan,
    borderCurve: 'continuous',
    borderWidth: 2,
  },
  quiet: { opacity: 0.55 },
  mark: { width: pwSize.mark, height: pwSize.mark, borderRadius: pwSize.mark / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, flexShrink: 1 },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  name: { ...pwType.option, color: pw.ink },
  nameQuiet: { color: pw.inkSoft },
  tag: { height: pwSize.tag, borderRadius: pwSize.tag / 2, paddingHorizontal: 10, backgroundColor: pw.violet, justifyContent: 'center' },
  tagText: { ...pwType.pill, color: pw.onViolet },
  note: { ...pwType.fine, color: pw.inkSoft },
  phrase: { alignItems: 'flex-end', flexShrink: 0, maxWidth: '45%' },
  stackedPhrase: { marginTop: 2 },
  amount: { ...pwType.amount, color: pw.ink },
  unit: { ...pwType.unit, color: pw.inkSoft },
  pending: { width: 64, height: 14, borderRadius: 7, backgroundColor: pw.track },
});
