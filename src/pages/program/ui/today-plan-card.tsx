import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import FlashIcon from '@hugeicons/core-free-icons/FlashIcon';
import SquareLock02Icon from '@hugeicons/core-free-icons/SquareLock02Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import type { SessionMinutes } from '@/entities/program';
import { useCareStreakVisible } from '@/features/care-week';
import { CHROME_MAX_FONT_SCALE, colors, fonts, target } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { Action } from '@/shared/ui/dawn';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';
import { TITLE_SCALE } from '@/widgets/session-player';

import type { TodayVariant } from '../model/plan-view';
import { WaitCaption } from './wait-caption';

export const MINUTE_CHOICES: readonly SessionMinutes[] = [3, 5, 10];

const MOVE = 60;

export type TodayMove = {
  id: string;
  title: string;
  dose: string;
  /** A hold or a timed move. */
  timed: boolean;
  done: boolean;
};

/** What a finished day earned: its minutes, its moves or tests, the run of days. Never a pain figure. */
export type TodayEarned = {
  minutes: number;
  count: number;
  test: boolean;
  streak: number;
};

export type TodayPlanCardProps = {
  variant: TodayVariant;
  /** "Strength · arch", "Test day", "Rest day", or "Day 1". */
  title: string;
  /** The minutes the session runs at, once chosen. */
  minutes: number;
  /** The choice of 3, 5 or 10, on a planned session only. */
  choice: SessionMinutes;
  onChoice: (minutes: SessionMinutes) => void;
  moves: readonly TodayMove[];
  onStart: () => void;
  onDetail?: () => void;
  resumable?: boolean;
  /** "Not up for it?": the 2-minute version instead. */
  onShort?: () => void;
  /** Why today differs from the plan: a big day yesterday, a short night. */
  note?: string | null;
  /** The first free session: its own two minutes, with no choice of length and no shorter version. */
  firstSession?: boolean;
  firstSteps?: {
    title: string;
    duration: string;
    status: 'ready' | 'done' | 'partial';
    onPress: () => void;
  };
  /** A test day: what the three tests are for. */
  testBody: string;
  /** The three tests' names, a test day only. */
  tests: readonly string[];
  /** A rest day: the routine its button opens. */
  restRoutine: { label: string; onPress: () => void } | null;
  /** When the next session opens, epoch ms, for a rest day and a finished one. */
  nextAt: number | null;
  earned: TodayEarned | null;
  /** A finished test day: its results again, read-only. */
  onResults?: () => void;
  onPreview: (exerciseId: string) => void;
  /** Looking around without buying, past Day 1 (a test from the start). */
  locked?: boolean;
};

/**
 * Today on the plan, unboxed under its marker in the day path: what it is as
 * a title, how long and how many moves as one muted line, the moves as rows
 * (a drawing, a name, the dose, a ring that fills once the move is ticked in
 * today's log) and one violet action. The shorter version is a quiet line
 * under it, never a second button. A test day names its tests, a rest day
 * its wait, a finished one what it earned.
 */
export function TodayPlanCard(props: TodayPlanCardProps) {
  const { variant, title, minutes, choice, onChoice, moves, onStart, onShort, note, testBody, tests, restRoutine, nextAt } = props;
  const { earned, onResults, onPreview, firstSteps, locked = false, firstSession = false } = props;
  const t = useT();
  const { fontScale } = useWindowDimensions();
  const showStreak = useCareStreakVisible();
  const large = fontScale >= 1.35;
  const working = variant === 'session' || variant === 'easy';
  const meta = t('player.header.meta', {
    minutes: t('quick.minutes', { count: minutes }),
    moves: t('quick.moves', { count: moves.length }),
  });

  return (
    <View style={styles.block}>
      {firstSteps != null && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void Haptics.selectionAsync();
            firstSteps.onPress();
          }}
          style={({ pressed }) => [styles.morning, pressed && styles.pressed]}>
          <View style={styles.moveText}>
            <Text style={styles.moveName}>{firstSteps.title}</Text>
            <Text style={styles.meta}>
              {firstSteps.status === 'done' ? t('pages.plan.path.done')
                : firstSteps.status === 'partial' ? t('pages.plan.partial')
                : t('pages.plan.freeRoutine', { duration: firstSteps.duration })}
            </Text>
          </View>
          <HugeiconsIcon
            icon={firstSteps.status === 'done' ? Tick02Icon : ArrowRight01Icon}
            size={22}
            color={colors.accent}
            strokeWidth={2.4}
          />
        </Pressable>
      )}
      <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE}>
        {title}
      </Text>
      {working && (
        <Text style={styles.sub} maxFontSizeMultiplier={TITLE_SCALE}>
          {meta}
        </Text>
      )}
      {working && note != null && (
        <Text style={styles.body} maxFontSizeMultiplier={TITLE_SCALE}>
          {note}
        </Text>
      )}

      {variant === 'session' && !firstSession && <MinuteChoice minutes={choice} onMinutes={onChoice} />}

      {working && moves.length > 0 && (
        <View style={styles.moves}>
          {moves.map((move, index) => (
            <View key={move.id}>
              {index > 0 && <View style={styles.rule} />}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  move.done
                    ? t('pages.plan.moveDoneA11y', { name: move.title })
                    : t('pages.plan.chipPreviewA11y', { name: move.title })
                }
                accessibilityValue={{ text: move.dose }}
                onPress={() => onPreview(move.id)}
                style={({ pressed }) => [styles.move, pressed && styles.pressed]}>
                <ExerciseThumbnail exerciseId={move.id} width={MOVE} />
                <View style={styles.moveText}>
                  <Text style={styles.moveName} maxFontSizeMultiplier={TITLE_SCALE}>
                    {move.title}
                  </Text>
                  <Text style={styles.meta} maxFontSizeMultiplier={TITLE_SCALE}>
                    {move.dose}
                  </Text>
                </View>
                <View style={[styles.tick, move.done && styles.tickDone]}>
                  {move.done && <HugeiconsIcon icon={Tick02Icon} size={16} color={colors.onAccent} strokeWidth={3} />}
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {variant === 'test' && (
        <>
          <Text style={styles.body}>{testBody}</Text>
          <View style={styles.tests}>
            {tests.map((name) => (
              <Text key={name} style={styles.testName} maxFontSizeMultiplier={TITLE_SCALE}>
                {name}
              </Text>
            ))}
          </View>
        </>
      )}

      {variant === 'rest' && (
        <>
          <Text style={styles.body}>{t('pages.plan.rest')}</Text>
          {nextAt != null && <WaitCaption at={nextAt} style={styles.sub} />}
          {restRoutine != null && (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void Haptics.selectionAsync();
                restRoutine.onPress();
              }}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
              <Text style={styles.linkText} maxFontSizeMultiplier={TITLE_SCALE}>
                {restRoutine.label}
              </Text>
            </Pressable>
          )}
        </>
      )}

      {variant === 'done' && earned != null && (
        <>
          <View style={[styles.stats, large && styles.statsLarge]}>
            <Stat
              value={t('quick.minutes', { count: earned.minutes })}
              a11y={t('pages.plan.earnedMinutesA11y', { count: earned.minutes })}
            />
            <Stat
              value={
                earned.test
                  ? t('pages.program.testCount', { count: earned.count })
                  : t('quick.moves', { count: earned.count })
              }
              a11y={
                earned.test
                  ? t('pages.plan.earnedTestsA11y', { count: earned.count })
                  : t('pages.plan.earnedMovesA11y', { count: earned.count })
              }
            />
            {showStreak && earned.streak > 1 && (
              <Stat
                value={t('careWeek.streak', { count: earned.streak })}
                a11y={t('careWeek.streak', { count: earned.streak })}
              />
            )}
          </View>
          {nextAt != null && <WaitCaption at={nextAt} style={styles.sub} />}
          {onResults != null && (
            <Pressable
              accessibilityRole="button"
              onPress={onResults}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
              <Text style={styles.linkText} maxFontSizeMultiplier={TITLE_SCALE}>
                {t('pages.plan.seeResults')}
              </Text>
            </Pressable>
          )}
        </>
      )}

      {(working || variant === 'test') && (
        <View style={styles.actions}>
          <Action
            label={t(locked ? 'pages.plan.unlock' : props.resumable ? 'firstRun.session.resume' : 'pages.plan.start')}
            play={!locked}
            onPress={onStart}
          />
          {props.onDetail != null && (
            <Pressable
              accessibilityRole="button"
              onPress={props.onDetail}
              style={({ pressed }) => [styles.short, pressed && styles.pressed]}>
              <Text style={styles.shortText}>{t('player.detail.whyTitle')}</Text>
            </Pressable>
          )}
          {locked && (
            <View style={styles.lockNote} accessible>
              <HugeiconsIcon icon={SquareLock02Icon} size={16} color={colors.text2} strokeWidth={2} />
              <Text style={styles.lockText} maxFontSizeMultiplier={TITLE_SCALE}>
                {t('pages.plan.unlocks')}
              </Text>
            </View>
          )}
          {working && !locked && !firstSession && onShort != null && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('pages.plan.notUpForIt')}
              onPress={() => {
                void Haptics.selectionAsync();
                onShort();
              }}
              style={({ pressed }) => [styles.short, pressed && styles.pressed]}>
              <HugeiconsIcon icon={FlashIcon} size={18} color={colors.text2} strokeWidth={2} />
              <Text style={styles.shortText} maxFontSizeMultiplier={TITLE_SCALE}>
                {t('pages.plan.notUpForIt')}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

function Stat({ value, a11y }: { value: string; a11y: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={a11y}>
      <Text style={styles.statValue} maxFontSizeMultiplier={TITLE_SCALE}>
        {value}
      </Text>
    </View>
  );
}

/** How long, as three plain choices: a radio group to a screen reader, the chosen one underlined in violet. */
function MinuteChoice({
  minutes,
  onMinutes,
}: {
  minutes: SessionMinutes;
  onMinutes: (minutes: SessionMinutes) => void;
}) {
  const t = useT();
  return (
    <View style={styles.choices} accessibilityRole="radiogroup">
      {MINUTE_CHOICES.map((m) => {
        const on = m === minutes;
        const label = t('session.minutes', { count: m });
        return (
          <Pressable
            key={m}
            onPress={() => {
              void Haptics.selectionAsync();
              onMinutes(m);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={label}
            style={({ pressed }) => [styles.choice, on && styles.choiceOn, pressed && styles.pressed]}>
            <Text
              style={[styles.choiceText, on && styles.choiceTextOn]}
              numberOfLines={1}
              maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: 8 },
  morning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: target.min,
    paddingVertical: 12,
    marginBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  title: { ...fonts.bold(22, -0.45), color: colors.text },
  sub: { ...fonts.regular(15), color: colors.text2 },
  meta: { ...fonts.regular(17), color: colors.text2 },
  body: { ...fonts.regular(17), color: colors.text },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 4 },
  choice: { minHeight: target.min, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  choiceOn: { borderBottomColor: colors.accent },
  choiceText: { ...fonts.semibold(17), color: colors.text2 },
  choiceTextOn: { color: colors.text },
  moves: { marginTop: 4 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.separator, marginLeft: MOVE + 14 },
  move: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: MOVE + 16, paddingVertical: 8 },
  moveText: { flex: 1, gap: 1 },
  moveName: { ...fonts.semibold(17), color: colors.text },
  tick: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.separator,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  tests: { gap: 2 },
  testName: { ...fonts.medium(17), color: colors.text },
  link: { alignSelf: 'flex-start', minHeight: target.min, justifyContent: 'center' },
  linkText: { ...fonts.semibold(17), color: colors.accent },
  stats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, rowGap: 4 },
  statsLarge: { flexDirection: 'column' },
  stat: { flexDirection: 'row', alignItems: 'center', maxWidth: '100%' },
  statValue: { ...fonts.semibold(19), color: colors.text, fontVariant: ['tabular-nums'], flexShrink: 1 },
  actions: { gap: 4, marginTop: 10 },
  lockNote: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', paddingVertical: 4 },
  lockText: { ...fonts.regular(17), color: colors.text2, flexShrink: 1, textAlign: 'center' },
  short: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: target.min },
  shortText: { ...fonts.medium(15), color: colors.text2, flexShrink: 1, textAlign: 'center' },
  pressed: { opacity: 0.55 },
});
