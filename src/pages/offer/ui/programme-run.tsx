import { useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';

import { oweCompletion, seen, take, updateDiscount, type SellingStep } from '@/entities/offer';
import { todayKey } from '@/entities/program';
import { dailyZones, hasNewPlaces, sessionName, type Programme, type SessionId } from '@/entities/programme';
import { freeFinishedAt, freeSession, offerSeated, sampleMove, spendSample, startSample } from '@/entities/purchase';
import { dayOneRun, finishDayOne } from '@/features/first-session';
import { noteRoutineFinished, programmeSession } from '@/features/next-session';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { finishRoutine, timedPlaylist } from '@/widgets/routine-player';
import { SessionView } from '@/widgets/session-player';

import { freeSteps } from '../model/free-steps';

export function ProgrammeRun({ programme, paid, next, go, back }: {
  programme: Programme; paid: boolean; next: SessionId; go: (step: SellingStep | null) => void;
  back: Ref<() => void>;
}) {
  const [seated] = useState(() => freeSession() === 'seated');
  const language = useLanguage();
  const t = useT();
  const [run] = useState(() => {
    const { day, date } = dayOneRun();
    const now = Date.now();
    const marks = dailyZones(now);
    const following = paid && freeSession() === 'used' ? programmeSession(programme, next, now, marks) : null;
    const id = following?.pick.kind === 'protocol' ? following.pick.id : following ? 'aching' : programme.free.id;
    const steps = timedPlaylist(following?.steps ?? freeSteps(programme, seated, now, marks));
    const minutes = Math.max(1, Math.round(steps.reduce((total, step) => total + step.seconds, 0) / 60));
    const softened = hasNewPlaces(programme.person, marks);
    return { date, day: { ...day, minutes }, routineId: seated ? undefined : id, steps, minutes, softened };
  });
  const started = useRef(false);
  const finished = useRef<boolean | null>(null);
  const sample = useMemo(() => paid ? undefined : {
    onStart: () => {
      if (started.current) return;
      started.current = startSample();
      if (started.current) track('free_session_started');
      else go(null);
    },
    onMove: (index: number) => sampleMove(index, run.steps.length),
    onPain: () => {
      track('free_session_stopped');
      offerSeated();
      updateDiscount({ quiet: true });
      go('softer');
    },
  }, [paid, run, go]);
  const leave = () => {
    if (paid || !started.current) return go(null);
    if (finished.current) return go('felt');
    track('free_session_stopped');
    go(take('early') ? 'early' : null);
  };
  useImperativeHandle(back, () => leave);
  return (
    <SessionView day={run.day} routineId={run.routineId} playlist={run.steps} dayOne={!paid} library={paid} feedback={false} sample={sample}
      title={paid ? undefined : seated ? t('sell.seated') : sessionName(programme, programme.free.id, language)}
      resumeKey={paid ? undefined : `programme-sample:${seated ? 'seated' : 'first'}`}
      onBack={leave}
      onComplete={outcome => {
        if (finished.current != null || (!paid && freeFinishedAt() == null)) return;
        const date = run.date ?? todayKey();
        if (paid) {
          finished.current = finishRoutine(run, date, outcome);
          if (finished.current) spendSample();
          return;
        }
        finished.current = finishDayOne(run, outcome.skipped);
        if (!finished.current) return;
        if (!outcome.early && !outcome.skipped.length) noteRoutineFinished(run.routineId, date);
        track('free_session_finished');
        if (!seen('done')) oweCompletion(true);
      }}
      onFinish={() => {
        if (!finished.current) return leave();
        go(paid ? null : 'felt');
      }}
    />
  );
}
