import { useEffect, useLayoutEffect, useRef } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { markDayOneOpen } from '@/entities/session';
import { finishDayOne, leaveDayOneEarly, type DayOneRun } from '@/features/first-session';
import { noteRoutineFinished } from '@/features/next-session';
import { palette } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { SessionView, type SessionLeft } from '@/widgets/session-player';

export type DayOneSessionProps = {
  /** The run to play, or null while it is not playing. */
  run: DayOneRun | null;
  /** Closed, finished or not: the host drops the run. `finished` is whether it was filed as Day 1. */
  onClose: (result: { finished: boolean }) => void;
};

/**
 * The day-one session, in a page sheet: over the onboarding's first-session
 * step on a first run, and over Home when it is resumed or started from the
 * hero.
 *
 * A widget because the player is one and a page may not reach into another
 * page. Free (`free`): these two minutes are everybody's. The closing screen
 * asks how it felt (`feedback`), never "2 more good reps?". Finishing files it
 * (`finishDayOne`); closing it before the end files nothing, and where they
 * were is kept for "Continue".
 *
 * The page colour is on the sheet itself, not on the player, so the sheet
 * keeps it while it slides away with the player already gone.
 */
export function DayOneSession({ run, onClose }: DayOneSessionProps) {
  const scheme = useColorScheme();
  const t = useT();
  const visible = run != null;
  useLayoutEffect(() => (visible ? markDayOneOpen() : undefined), [visible]);
  /** The last move ran out. A sheet swiped away over the closing sheet after
   * that still files the session: the two minutes were done. */
  const completed = useRef(false);
  /** The moves passed over with Skip, filed as skipped rather than done. */
  const skipped = useRef<readonly string[]>([]);
  const dismissed = useRef(false);
  const openedAt = useRef(Date.now());
  useEffect(() => {
    completed.current = false;
    dismissed.current = false;
    skipped.current = [];
    openedAt.current = Date.now();
  }, [run]);
  const closed = (finished: boolean, via: SessionLeft['via'] | 'swipe' | 'finish', move: number) => {
    track('day1_session_closed', {
      move,
      finished,
      seconds: Math.round((Date.now() - openedAt.current) / 1000),
      via,
    });
  };
  const finish = () => {
    if (run == null || dismissed.current || !completed.current) return;
    dismissed.current = true;
    const finished = finishDayOne(run, skipped.current);
    if (!finished) leaveDayOneEarly();
    closed(finished && skipped.current.length === 0, 'finish', run.steps.length);
    onClose({ finished });
  };
  const dismiss = (left?: SessionLeft) => {
    if (run == null || dismissed.current) return;
    if (completed.current) {
      finish();
      return;
    }
    // Left before the end: nothing is filed and the card is not raised again;
    // where they were is kept for "Continue Day 1" on Home.
    dismissed.current = true;
    closed(false, left?.via ?? 'swipe', left?.move ?? 0);
    leaveDayOneEarly();
    onClose({ finished: false });
  };
  return (
    <Modal animationType="slide" presentationStyle="fullScreen" visible={visible} onRequestClose={() => dismiss()}>
      <GestureHandlerRootView style={[styles.player, { backgroundColor: palette[scheme].background }]}>
        {run != null && (
          <SessionView
            day={run.day}
            playlist={run.steps}
            title={t('relief.tab')}
            free
            dayOne
            feedback
            onBack={dismiss}
            onComplete={(outcome) => {
              completed.current = !outcome.early;
              skipped.current = outcome.skipped;
              if (!outcome.early && !outcome.skipped.length && run.date) noteRoutineFinished(run.routineId, run.date);
            }}
            onFinish={finish}
          />
        )}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  player: { flex: 1 },
});
