import ArrowLeft01Icon from '@hugeicons/core-free-icons/ArrowLeft01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatExerciseDose, type PlannedExercise } from '@/entities/program';
import { colors, fonts, target } from '@/shared/config';
import { useT, type Translate } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';
import { RoundButton, TITLE_SCALE } from '@/widgets/session-player';

import { GUTTER } from './rhythm';

export type DetailMove = {
  id: string;
  title: string;
  dose: string;
  /** Ticked today already, from the day log. */
  done: boolean;
};

export type SessionDetailProps = {
  /** The day, "Tuesday". */
  title: string;
  /** "5 min · 4 moves". */
  meta: string;
  /** The session at the plan's dose, for the big number. */
  minutes: number;
  moves: readonly DetailMove[];
  /** The plan engine's one line on why today looks the way it does. */
  why: string | null;
  startLabel: string;
  onStart: () => void;
  onBack: () => void;
  onPreview: (exerciseId: string) => void;
};

const THUMB = 60;

/** Each planned move as a row: its name, its dose, and whether it is done today. */
export function detailMoves(
  t: Translate,
  exercises: readonly PlannedExercise[],
  ticked: readonly string[],
  title: (id: string) => string,
): DetailMove[] {
  return exercises.map((e) => ({
    id: e.id,
    title: title(e.id),
    dose: formatExerciseDose(t, e.id, e.dose),
    done: ticked.includes(e.id),
  }));
}

/**
 * Today's session before it starts: a round back button, the day as the
 * title, how long and how many moves as one muted line (and how many are done
 * today once any is), the plan's one line on why, then the moves as plain
 * rows between hairlines: a drawing, a name, the dose, a chevron to its
 * sheet, or a tick once done. One violet action is pinned at the bottom.
 */
export function SessionDetail({ title, meta, moves, why, startLabel, onStart, onBack, onPreview }: SessionDetailProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale > 1.6;
  const done = moves.filter((move) => move.done).length;

  return (
    <View style={styles.root}>
      <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
        <RoundButton icon={ArrowLeft01Icon} label={t('common.back')} tone="well" onPress={onBack} />
      </View>

      <ScrollView
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Text maxFontSizeMultiplier={TITLE_SCALE} accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.meta} maxFontSizeMultiplier={TITLE_SCALE}>
          {done > 0 ? `${meta} · ${t('pages.plan.movesProgress', { done, total: moves.length })}` : meta}
        </Text>
        {why != null && (
          <Text style={styles.why} maxFontSizeMultiplier={TITLE_SCALE}>
            {why}
          </Text>
        )}

        <View style={styles.list}>
          {moves.map((move, index) => (
            <View key={move.id + '-' + index}>
              {index > 0 && <View style={[styles.rule, !stacked && { marginLeft: THUMB + 14 }]} />}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={move.title + ', ' + move.dose}
                accessibilityHint={t('player.detail.rowHint')}
                accessibilityState={{ checked: move.done }}
                onPress={() => onPreview(move.id)}
                style={({ pressed }) => [styles.row, stacked && styles.rowStacked, pressed && styles.pressed]}>
                <ExerciseThumbnail exerciseId={move.id} width={THUMB} />
                <View style={[styles.facts, stacked && styles.factsStacked]}>
                  <Text style={styles.name} maxFontSizeMultiplier={TITLE_SCALE}>
                    {move.title}
                  </Text>
                  <Text style={styles.dose} maxFontSizeMultiplier={TITLE_SCALE}>
                    {move.dose}
                  </Text>
                </View>
                {move.done ? (
                  <View style={styles.done}>
                    <HugeiconsIcon icon={Tick02Icon} size={16} color={colors.onAccent} strokeWidth={3} />
                  </View>
                ) : (
                  !stacked && <HugeiconsIcon icon={ArrowRight01Icon} size={20} color={colors.text3} strokeWidth={2.2} />
                )}
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Action label={startLabel} play onPress={onStart} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { paddingHorizontal: GUTTER, paddingBottom: 8, flexDirection: 'row' },
  content: { paddingHorizontal: GUTTER, paddingTop: 8, paddingBottom: 24, gap: 6 },
  title: { ...fonts.bold(32, -0.85), color: colors.text },
  meta: { ...fonts.regular(15), color: colors.text2 },
  why: { ...fonts.regular(17), color: colors.text, marginTop: 8 },
  list: { marginTop: 20 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: Math.max(target.min, THUMB + 20),
    paddingVertical: 10,
  },
  rowStacked: { flexDirection: 'column', alignItems: 'flex-start', paddingVertical: 16 },
  pressed: { opacity: 0.55 },
  facts: { flex: 1, gap: 2 },
  factsStacked: { flex: 0, alignSelf: 'stretch' },
  name: { ...fonts.semibold(19, -0.2), color: colors.text },
  dose: { ...fonts.regular(17), color: colors.text2 },
  done: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dock: { paddingHorizontal: GUTTER, paddingTop: 12, backgroundColor: colors.bg },
});
