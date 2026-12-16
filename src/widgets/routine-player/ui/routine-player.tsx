import { useMemo, useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PROGRAM, TODAY_INDEX, recordSession, todayKey } from '@/entities/program';
import { colors } from '@/shared/config';
import { SessionView, type PlaylistStep } from '@/widgets/session-player';

/** What the player runs: a Library routine, or the relief flow's list by spot. */
export type PlayableRoutine = {
  /** The protocol id, recorded with the session; none for a list by spot. */
  readonly routineId?: string;
  readonly title: string;
  readonly cue?: string;
  readonly minutes: number;
  readonly steps: readonly { readonly exerciseId: string; readonly seconds: number; readonly switchAtHalf?: boolean }[];
  readonly free: boolean;
  readonly everyone?: boolean;
  /** Ask how the foot feels at the end. */
  readonly feedback?: boolean;
};

type Props = {
  routine: PlayableRoutine;
  onClose: () => void;
  onFinished: () => void;
};

export function RoutinePlayer({ routine, onClose, onFinished }: Props) {
  const [date] = useState(() => todayKey());

  const day = useMemo(
    () => ({
      ...PROGRAM[TODAY_INDEX],
      kind: 'recovery' as const,
      minutes: routine.minutes,
      checkpoint: false,
    }),
    [routine.minutes],
  );

  const playlist: readonly PlaylistStep[] = useMemo(
    () =>
      routine.steps.map((step) => ({
        exerciseId: step.exerciseId,
        seconds: step.seconds,
        perSide: step.switchAtHalf === true,
      })),
    [routine],
  );

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      {/* The modal is its own root view, outside the navigator, so nothing
          paints it unless it does. */}
      <GestureHandlerRootView style={[styles.player, { backgroundColor: colors.bg }]}>
        <SessionView
          day={day}
          playlist={playlist}
          library
          feedback={routine.feedback}
          cue={routine.cue}
          title={routine.title}
          free={routine.free}
          everyone={routine.everyone}
          onBack={onClose}
          onFinish={({ skipped, early }) => {
            const completed = routine.steps.filter((step) => !skipped.includes(step.exerciseId));
            if (completed.length === 0) {
              onClose();
              return;
            }
            recordSession({
              date,
              source: 'library',
              ...(routine.routineId != null ? { routineId: routine.routineId } : {}),
              minutes: skipped.length === 0 ? routine.minutes : Math.max(1, Math.round(completed.reduce((sum, step) => sum + step.seconds, 0) / 60)),
              exercises: routine.steps.map((step) =>
                skipped.includes(step.exerciseId)
                  ? { id: step.exerciseId, status: 'skipped' as const, skippedForToday: true as const }
                  : { id: step.exerciseId, status: 'done' as const },
              ),
              feedback: null,
              inSessionPain: null,
              completedAt: Date.now(),
            });
            if (early || skipped.length > 0) onClose();
            else onFinished();
          }}
        />
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  player: { flex: 1 },
});
