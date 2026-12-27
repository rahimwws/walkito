import { useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PROGRAM, TODAY_INDEX, blockFor, dayNumberFor, playlistOf, programState, recordSession, todayKey } from '@/entities/program';
import type { ProtocolStep } from '@/entities/protocols';
import { noteRoutineFinished } from '@/features/next-session';
import { colors } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { moveKeys } from '@/shared/lib/exercise-dose';
import { SessionView, type PlaylistStep } from '@/widgets/session-player';

/** What the player runs: a Library routine, or the relief flow's list by spot. */
export type PlayableRoutine = {
  /** The protocol id, recorded with the session; none for a list by spot. */
  readonly routineId?: string;
  readonly title: string;
  readonly cue?: string;
  readonly minutes: number;
  readonly steps: readonly PlaylistStep[];
  readonly free: boolean;
  readonly everyone?: boolean;
  /** Ask how the foot feels at the end. */
  readonly feedback?: boolean;
};

export function timedPlaylist(steps: readonly ProtocolStep[]) {
  return steps.map(({ exerciseId, seconds, switchAtHalf, fixedSide, dose, restAfter }) => dose
    ? { ...playlistOf([{ id: exerciseId, dose }])[0], seconds, restAfter }
    : { exerciseId, seconds, perSide: switchAtHalf === true, fixedSide });
}

type Props = {
  routine: PlayableRoutine;
  onClose: () => void;
  onCompleted?: () => void;
  onFinished: () => void;
};

export function RoutinePlayer({ routine: initial, onClose, onCompleted, onFinished }: Props) {
  const [routine] = useState(initial);
  const [date] = useState(() => todayKey());
  const status = useRef<'playing' | 'finished' | 'partial' | 'closed'>('playing');
  const close = () => {
    if (status.current === 'closed') return;
    const finished = status.current === 'finished';
    status.current = 'closed';
    if (finished) onFinished();
    else onClose();
  };

  const day = useMemo(
    () => ({
      ...PROGRAM[TODAY_INDEX],
      kind: 'recovery' as const,
      minutes: routine.minutes,
      checkpoint: false,
    }),
    [routine.minutes],
  );

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={close}>
      {/* The modal is its own root view, outside the navigator, so nothing
          paints it unless it does. */}
      <GestureHandlerRootView style={[styles.player, { backgroundColor: colors.bg }]}>
        <SessionView
          day={day}
          playlist={routine.steps}
          library
          feedback={routine.feedback}
          cue={routine.cue}
          title={routine.title}
          free={routine.free}
          everyone={routine.everyone}
          onBack={close}
          onComplete={({ skipped, early }) => {
            if (status.current !== 'playing') return;
            status.current = 'partial';
            const keys = moveKeys(routine.steps.map(step => step.exerciseId));
            const completed = routine.steps.filter((_, i) => !skipped.includes(keys[i]));
            if (completed.length === 0) return;
            recordSession({
              date,
              source: 'library',
              ...(routine.routineId != null ? { routineId: routine.routineId } : {}),
              minutes: skipped.length === 0 ? routine.minutes : Math.max(1, Math.round(completed.reduce((sum, step) => sum + step.seconds, 0) / 60)),
              exercises: routine.steps.map((step, i) =>
                skipped.includes(keys[i])
                  ? { id: step.exerciseId, status: 'skipped' as const, skippedForToday: true as const }
                  : { id: step.exerciseId, status: 'done' as const },
              ),
              feedback: null,
              inSessionPain: null,
              completedAt: Date.now(),
            });
            if (early || skipped.length > 0) return;
            status.current = 'finished';
            const state = programState();
            const number = dayNumberFor(state, date);
            track('session_completed', {
              source: 'library', day: number, block: blockFor(number, state.planLength)?.index ?? 0, kind: day.kind, checkpoint: false,
            });
            noteRoutineFinished(routine.routineId, date);
            onCompleted?.();
          }}
          onFinish={close}
        />
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  player: { flex: 1 },
});
