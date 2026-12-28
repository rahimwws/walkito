import { useEffect, useLayoutEffect, useRef } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { todayKey } from '@/entities/program';
import { markDayOneOpen } from '@/entities/session';
import { finishDayOne, leaveDayOneEarly, type DayOneRun } from '@/features/first-session';
import { noteRoutineFinished } from '@/features/next-session';
import { palette } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { useModalDismissal } from '@/shared/lib/use-modal-dismissal';
import { SessionView, type SessionLeft } from '@/widgets/session-player';

export type DayOneSessionProps = {
  /** The run to play, or null while it is not playing. */
  run: DayOneRun | null;
  onCompleted?: () => void;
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
export function DayOneSession({ run, onClose, onCompleted }: DayOneSessionProps) {
  const scheme = useColorScheme();
  const t = useT();
  const visible = run != null;
  const modal = useModalDismissal();
  useLayoutEffect(() => (visible ? markDayOneOpen() : undefined), [visible]);
  const completed = useRef<{ filed: boolean; full: boolean } | null>(null);
  const dismissed = useRef(false);
  const openedAt = useRef(Date.now());
  useEffect(() => {
    completed.current = null;
    dismissed.current = false;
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
    closed(completed.current.full, 'finish', run.steps.length);
    const finished = completed.current.filed;
    modal.close(() => onClose({ finished }));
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
    modal.close(() => onClose({ finished: false }));
  };
  return (
    <Modal animationType="slide" presentationStyle="fullScreen" visible={visible && !modal.closing} onRequestClose={() => dismiss()} onDismiss={modal.onDismiss}>
      <GestureHandlerRootView style={[styles.player, { backgroundColor: palette[scheme].background }]}>
        {run != null && (
          <SessionView
            day={run.day}
            routineId={run.routineId}
            playlist={run.steps}
            title={t('relief.tab')}
            free
            dayOne
            feedback
            onBack={dismiss}
            onComplete={({ early, skipped }) => {
              if (early || dismissed.current || completed.current) return;
              const date = run.date ?? todayKey(openedAt.current);
              const filed = finishDayOne({ ...run, date }, skipped);
              const full = filed && skipped.length === 0;
              completed.current = { filed, full };
              if (full) {
                noteRoutineFinished(run.routineId, date);
                onCompleted?.();
              }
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
