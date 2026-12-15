import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowUp01Icon from '@hugeicons/core-free-icons/ArrowUp01Icon';
import SquareLock02Icon from '@hugeicons/core-free-icons/SquareLock02Icon';
import Tick02Icon from '@hugeicons/core-free-icons/Tick02Icon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { exerciseById, formatExerciseDose, fromDateKey, sessions, type PlanDay } from '@/entities/program';
import { colors, fonts, target } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { ExerciseThumbnail } from '@/shared/ui/step-photos';
import { TITLE_SCALE } from '@/widgets/session-player';

import { MARKER } from './rhythm';

const DOT = 24;

export type WeekPathProps = {
  days: readonly PlanDay[];
  /** `YYYY-MM-DD`. */
  today: string;
  titleOf: (day: PlanDay) => string;
  /** Whether a session is on record for the day. Only asked of days up to today. */
  done: (date: string) => boolean;
  /** A test day: what its three tests are. */
  testBody: string;
  /** Looking around without buying, past Day 1: a day ahead carries a lock. */
  locked: boolean;
  onPreview: (exerciseId: string) => void;
  /** Today's content, drawn under its own marker in place of the plain row. */
  todaySlot: ReactNode;
};

/**
 * The week as a path, day by day in the order they fall: no boxes, a marker
 * and a line down the left. A tick is a day whose session is on record, the
 * filled violet marker is today, an empty ring is a day ahead (a lock where
 * it is locked) or one that passed without a session. What a day is and how
 * long it takes come from the plan itself.
 */
export function WeekPath({ days, today, titleOf, done, testBody, locked, onPreview, todaySlot }: WeekPathProps) {
  return (
    <View>
      {days.map((day, index) => (
        <Row
          key={day.date}
          day={day}
          title={titleOf(day)}
          today={today}
          done={day.date <= today && done(day.date)}
          testBody={testBody}
          locked={locked}
          last={index === days.length - 1}
          onPreview={onPreview}
          slot={day.date === today ? todaySlot : null}
        />
      ))}
    </View>
  );
}

function Row({
  day,
  title,
  today,
  done,
  testBody,
  locked,
  last,
  onPreview,
  slot,
}: {
  day: PlanDay;
  title: string;
  today: string;
  done: boolean;
  testBody: string;
  locked: boolean;
  last: boolean;
  onPreview: (exerciseId: string) => void;
  slot: ReactNode;
}) {
  const t = useT();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const label = new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'short' }).format(
    fromDateKey(day.date),
  );
  const isToday = day.date === today;
  const past = day.date < today;
  const record = done && past
    ? sessions().find((session) => session.date === day.date && session.source === 'plan')
    : null;
  const rest = record == null && day.type === 'rest';
  const test = record == null && day.type === 'test';
  const moves = record != null
    ? record.exercises.filter((move) => move.status === 'done').map((move) => ({ id: move.id, dose: null }))
    : test || rest ? [] : day.exercises;
  const ahead = !isToday && !past;
  const lock = locked && !rest && !done && ahead;
  const skipped = past && !done && !rest;

  const length = t('quick.minutes', { count: record?.minutes ?? day.minutes });
  const meta = rest
    ? null
    : skipped
      ? t('pages.week.skipped')
      : test
        ? done ? t('pages.plan.path.done') : testBody
        : t('player.header.meta', { minutes: length, moves: t('quick.moves', { count: moves.length }) });
  const headingTitle = record != null ? t('pages.plan.path.done') : title;
  const name = lock ? `${label}, ${headingTitle}, ${t('quick.locked')}` : `${label}, ${headingTitle}`;
  const muted = rest || skipped;

  const marker = done ? (
    <View style={[styles.dot, styles.dotFilled]}>
      <HugeiconsIcon icon={Tick02Icon} size={16} color={colors.onAccent} strokeWidth={3} />
    </View>
  ) : isToday ? (
    <View style={styles.halo}>
      <View style={[styles.dot, styles.dotFilled]} />
    </View>
  ) : lock ? (
    <View style={[styles.dot, styles.dotRing]}>
      <HugeiconsIcon icon={SquareLock02Icon} size={14} color={colors.text3} strokeWidth={2.2} />
    </View>
  ) : (
    <View style={[styles.dot, styles.dotRing, muted && styles.dotQuiet]} />
  );

  const heading = (
    <View style={styles.headText}>
      <Text style={styles.label} maxFontSizeMultiplier={TITLE_SCALE}>
        {isToday ? `${t('home.hero.today')} · ${label}` : label}
      </Text>
      {!isToday && (
        <Text style={[styles.title, muted && styles.quiet]} maxFontSizeMultiplier={TITLE_SCALE}>
          {headingTitle}
        </Text>
      )}
      {!isToday && meta != null && (
        <Text style={styles.meta} maxFontSizeMultiplier={TITLE_SCALE}>
          {meta}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.row}>
      <View style={styles.rail} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={styles.markerBox}>{marker}</View>
        {!last && <View style={[styles.line, done && styles.lineDone]} />}
      </View>
      <View style={styles.body}>
        {isToday ? (
          <>
            <Text style={styles.label} maxFontSizeMultiplier={TITLE_SCALE}>
              {`${t('home.hero.today')} · ${label}`}
            </Text>
            {slot}
          </>
        ) : moves.length === 0 ? (
          <View
            accessible
            accessibilityLabel={name}
            accessibilityValue={meta == null ? undefined : { text: meta }}>
            {heading}
          </View>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityValue={{ text: done ? t('pages.plan.path.done') : (meta ?? '') }}
              accessibilityState={{ expanded: open }}
              onPress={() => {
                void Haptics.selectionAsync();
                setOpen((was) => !was);
              }}
              style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
              {heading}
              <HugeiconsIcon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size={22} color={colors.text3} strokeWidth={2} />
            </Pressable>
            {open && (
              <View style={styles.list}>
                {moves.map((move) => {
                  const moveName = exerciseById(move.id).title;
                  const dose = move.dose == null ? null : formatExerciseDose(t, move.id, move.dose);
                  return (
                    <Pressable
                      key={move.id}
                      accessibilityRole="button"
                      accessibilityLabel={t('pages.plan.chipPreviewA11y', { name: moveName })}
                      accessibilityValue={dose == null ? undefined : { text: dose }}
                      onPress={() => onPreview(move.id)}
                      style={({ pressed }) => [styles.move, pressed && styles.pressed]}>
                      <ExerciseThumbnail exerciseId={move.id} width={60} />
                      <View style={styles.moveText}>
                        <Text style={styles.moveName} maxFontSizeMultiplier={TITLE_SCALE}>
                          {moveName}
                        </Text>
                        {dose != null && (
                          <Text style={styles.meta} maxFontSizeMultiplier={TITLE_SCALE}>
                            {dose}
                          </Text>
                        )}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14 },
  rail: { width: MARKER, alignItems: 'center' },
  markerBox: { width: MARKER, height: MARKER + 2, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, borderRadius: 1, backgroundColor: colors.separator, marginTop: 2 },
  lineDone: { backgroundColor: colors.accent },
  dot: { width: DOT, height: DOT, borderRadius: DOT / 2, alignItems: 'center', justifyContent: 'center' },
  dotFilled: { backgroundColor: colors.accent },
  dotRing: { borderWidth: 2, borderColor: colors.separator },
  dotQuiet: { opacity: 0.6 },
  halo: {
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, paddingBottom: 26, gap: 4 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: target.min },
  headText: { flex: 1, gap: 2 },
  label: { ...fonts.medium(15), color: colors.text3 },
  title: { ...fonts.semibold(19, -0.2), color: colors.text },
  quiet: { color: colors.text2 },
  meta: { ...fonts.regular(17), color: colors.text2 },
  list: { gap: 4, marginTop: 8 },
  move: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: target.min + 4 },
  moveText: { flex: 1, gap: 1 },
  moveName: { ...fonts.medium(17), color: colors.text },
  pressed: { opacity: 0.55 },
});
