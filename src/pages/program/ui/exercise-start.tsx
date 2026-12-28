import { usePerson, stopHeld } from '@/entities/programme';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getIntake, useIntake } from '@/entities/profile';
import { playlistOf, useLogsVersion, usePlanVersion, type Exercise, type PlanDose } from '@/entities/program';
import { stopHeld, usePerson } from '@/entities/programme';
import { formatProtocolDuration, routineLocked } from '@/entities/protocols';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { dayOneDone, interceptProgramme, startFirstSession, type DayOneRun } from '@/features/first-session';
import { DoctorCheckButton } from '@/features/safety-check';
import { colors, fonts } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { sheet } from '@/shared/ui/workout';
import { DayOneSession } from '@/widgets/day-one-session';
import { RoutinePlayer, type PlayableRoutine } from '@/widgets/routine-player';

import { exerciseAccess } from '../model/exercise-access';

export function ExerciseStart({ exercise, dose, children }: {
  exercise: Exercise;
  dose: PlanDose;
  children: (canStart: boolean) => ReactNode;
}) {
  const t = useT();
  const router = useRouter();
  const entitled = useEntitled();
  const looking = useLookingAround();
  const intake = useIntake();
  useLogsVersion();
  usePlanVersion();
  const [dayOne, setDayOne] = useState<DayOneRun | null>(null);
  const [routine, setRoutine] = useState<PlayableRoutine | null>(null);
  const [access, refresh] = useState(0);
  const availability = exerciseAccess(exercise, intake);
  const person = usePerson();
  const locked = person ? !entitled && !stopHeld(person) : dayOneDone() && routineLocked({ free: false }, { entitled, looking });
  const steps = playlistOf([{ id: exercise.id, dose }]);
  const seconds = steps[0].seconds;
  const start = () => {
    if (routine || dayOne) return;
    if (interceptProgramme('routine', { exercise: exercise.id, title: exercise.title })) return;
    if (exerciseAccess(exercise, getIntake()) !== availability) {
      refresh(access + 1);
      return;
    }
    if (availability === 'stop') return;
    void Haptics.selectionAsync();
    if (availability === 'relief') {
      router.replace({ pathname: '/relief/session', params: { how: 'flare' } });
      return;
    }
    const first = !person && !dayOneDone();
    if (!first && routineLocked({ free: false }, { entitled, looking })) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) {
        router.back();
        askForPlans('routine', { exercise: exercise.id, title: exercise.title });
      } else router.push('/offer');
      return;
    }
    const minutes = Math.max(1, Math.round(seconds / 60));
    track('exercise_started', { exercise: exercise.id });
    if (first) setDayOne(startFirstSession(steps, minutes, looking));
    else setRoutine({ title: exercise.title, steps, minutes, free: false, feedback: true });
  };
  const completed = () => track('exercise_completed', { exercise: exercise.id });
  const finish = () => {
    setRoutine(null);
    router.back();
  };
  const duration = formatProtocolDuration(t, seconds);
  const actions = (
    <View style={styles.actions} {...REPLAY_MASK}>
      {availability === 'stop' ? (
        <>
          <Text style={styles.note}>{t('safety.resultA')}</Text>
          <DoctorCheckButton />
        </>
      ) : (
        <>
          {availability === 'relief' && <Text style={styles.note}>{t('quick.paused')}</Text>}
          <Pressable accessibilityRole="button" onPress={start} style={({ pressed }) => [styles.start, pressed && sheet.press]}>
            <Text style={styles.label}>{availability === 'relief' ? t('quick.flare.title')
              : locked ? t('yourPlanCare.options') : t('quick.startDuration', { duration })}</Text>
          </Pressable>
        </>
      )}
      <DayOneSession run={dayOne} onCompleted={completed} onClose={({ finished }) => {
        setDayOne(null);
        if (finished) finish();
      }} />
      {routine && <RoutinePlayer routine={routine} onCompleted={completed} onClose={() => setRoutine(null)} onFinished={finish} />}
    </View>
  );
  return <>{children(availability === 'play' && !locked)}{actions}</>;
}

const styles = StyleSheet.create({
  actions: { paddingHorizontal: 16, paddingTop: 12, gap: 12 },
  start: { ...sheet.button, backgroundColor: '#202022', paddingHorizontal: 16 },
  label: { ...fonts.medium(17, -0.3), color: '#FFF', flexShrink: 1, textAlign: 'center' },
  note: { ...fonts.regular(17), color: colors.text2 },
});
