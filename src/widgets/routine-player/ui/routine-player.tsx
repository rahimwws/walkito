import { useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PROGRAM, TODAY_INDEX, playlistOf, recordSession, todayKey } from '@/entities/program';
import type { ProtocolStep } from '@/entities/protocols';
import { noteRoutineFinished } from '@/features/next-session';
import { colors } from '@/shared/config';
import { moveKeys } from '@/shared/lib/exercise-dose';
import { useModalDismissal } from '@/shared/lib/use-modal-dismissal';
import { FullScreenModal } from '@/shared/ui/root-modal';
import { SessionView, type PlaylistStep, type SessionOutcome } from '@/widgets/session-player';

/** What the player runs: a Library routine, or the relief flow's list by spot. */
export type PlayableRoutine = {
  readonly softened?: boolean;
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

export function finishRoutine(
  routine: Pick<PlayableRoutine, 'routineId' | 'steps' | 'minutes' | 'softened'>,
  date: string,
  { skipped, early }: SessionOutcome,
) {
  const keys = moveKeys(routine.steps.map(step => step.exerciseId));
  const completed = routine.steps.filter((_, i) => !skipped.includes(keys[i]));
  if (completed.length === 0) return false;
  recordSession({
    date,
    source: 'library',
    ...(routine.softened && { softened: true }),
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
  if (early || skipped.length > 0) return false;
  noteRoutineFinished(routine.routineId, date);
  return true;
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
  const modal = useModalDismissal();
  const status = useRef<'playing' | 'finished' | 'partial' | 'closed'>('playing');
  const close = () => {
    if (status.current === 'closed') return;
    const finished = status.current === 'finished';
    status.current = 'closed';
    modal.close(finished ? onFinished : onClose);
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
    <FullScreenModal visible={!modal.closing} animationType="slide" onRequestClose={close} onDismiss={modal.onDismiss}>
      {/* The modal is its own root view, outside the navigator, so nothing
          paints it unless it does. */}
      <GestureHandlerRootView style={[styles.player, { backgroundColor: colors.bg }]}>
        <SessionView
          day={day}
          routineId={routine.routineId}
          playlist={routine.steps}
          library
          feedback={routine.feedback}
          cue={routine.cue}
          title={routine.title}
          free={routine.free}
          everyone={routine.everyone}
          onBack={close}
          onComplete={outcome => {
            if (status.current !== 'playing') return;
            status.current = 'partial';
            if (!finishRoutine(routine, date, outcome)) return;
            status.current = 'finished';
            onCompleted?.();
          }}
          onFinish={close}
        />
      </GestureHandlerRootView>
    </FullScreenModal>
  );
}

const styles = StyleSheet.create({
  player: { flex: 1 },
});
