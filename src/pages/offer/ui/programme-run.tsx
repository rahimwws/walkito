import { useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';

import { oweCompletion, seen, take, updateDiscount, type SellingStep } from '@/entities/offer';
import { todayKey } from '@/entities/program';
import { sessionName, type Programme, type SessionId } from '@/entities/programme';
import { freeFinishedAt, freeSession, offerSeated, sampleMove, spendSample, startSample } from '@/entities/purchase';
import { dayOneRun, finishDayOne } from '@/features/first-session';
import { noteRoutineFinished, programmeSession } from '@/features/next-session';
import { track } from '@/shared/lib/analytics';
import { useLanguage, useT } from '@/shared/lib/i18n';
import { timedPlaylist } from '@/widgets/routine-player';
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
    const following = paid && freeSession() === 'used';
    const id = following ? next : programme.free.id;
    const steps = timedPlaylist(following
      ? programmeSession(programme, id, now).steps : freeSteps(programme, seated, now));
    const minutes = Math.max(1, Math.round(steps.reduce((total, step) => total + step.seconds, 0) / 60));
    return { date, day: { ...day, minutes }, routineId: seated ? undefined : id, steps, minutes };
  });
  const started = useRef(false);
  const finished = useRef(false);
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
    <SessionView day={run.day} playlist={run.steps} dayOne={!paid} library={paid} feedback={false} sample={sample}
      title={paid ? undefined : seated ? t('sell.seated') : sessionName(programme, programme.free.id, language)}
      resumeKey={paid ? undefined : `programme-sample:${seated ? 'seated' : 'first'}`}
      onBack={leave}
      onComplete={({ skipped }) => {
        if (finished.current || (!paid && freeFinishedAt() == null)) return;
        finished.current = finishDayOne(run, skipped);
        if (!finished.current) return;
        noteRoutineFinished(run.routineId, run.date ?? todayKey());
        if (paid) spendSample();
        else {
          track('free_session_finished');
          if (!seen('done')) oweCompletion(true);
        }
      }}
      onFinish={() => {
        if (!finished.current) return leave();
        go(paid ? null : 'felt');
      }}
    />
  );
}
