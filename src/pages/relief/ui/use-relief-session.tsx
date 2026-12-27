import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useIntake } from '@/entities/profile';
import { gentleDayToday, planSettings, todayDayNumber, todayKey, useLogsVersion, usePlanVersion } from '@/entities/program';
import { PROTOCOLS_BY_ID } from '@/entities/protocols';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { urgentToday } from '@/entities/relief/safety';
import { dayOneDone, startFirstSession, type DayOneRun } from '@/features/first-session';
import { track } from '@/shared/lib/analytics';
import { sideRole } from '@/shared/lib/exercise-motion';
import { useT } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { DayOneSession } from '@/widgets/day-one-session';
import { RoutinePlayer, timedPlaylist, type PlayableRoutine } from '@/widgets/routine-player';
import { acknowledgePainRule, sideAt } from '@/widgets/session-player';

import { HOW_KEY, useZones } from '../model/last-zones';
import { RELIEF_HOWS, reliefFor, seatedOnlyFor, type ReliefHow } from '../model/pick';
import { homeChoice, sessionLocked, sessionOf } from '../model/session';

function isHow(value: unknown): value is ReliefHow {
  return typeof value === 'string' && (RELIEF_HOWS as readonly string[]).includes(value);
}

export function useReliefSession(mode: 'home' | 'stack' | 'card', requested?: string) {
  const t = useT();
  const router = useRouter();
  const intake = useIntake();
  usePlanVersion();
  useLogsVersion();
  const urgent = urgentToday(intake?.safety, intake == null ? null : todayKey(intake.completedAt), todayKey());
  const settling = todayDayNumber() <= 7;
  const seatedOnly = seatedOnlyFor(intake?.safety) || (planSettings().seatedStart === true && settling);
  const gentle = gentleDayToday(Date.now(), intake);
  const entitled = useEntitled();
  const looking = useLookingAround();

  const [choice, choose] = useState<ReliefHow>(gentle || seatedOnly ? 'flare' : 'first_steps');

  const [dayOne, setDayOne] = useState<DayOneRun | null>(null);
  const [routine, setRoutine] = useState<PlayableRoutine | null>(null);

  const zones = useZones();
  const morningReminder = mode === 'card' && requested === 'first_steps_reminder';
  const limits = { equipmentMissing: planSettings().equipmentMissing, settling, side: intake?.side };
  const choices = RELIEF_HOWS.map((key) => ({
    key,
    session: sessionOf(reliefFor({ how: key, zones, seatedOnly, gentle, morningReminder }), limits),
  }));
  const firstDone = dayOneDone();
  const access = { entitled, looking, firstDone };
  const saved = kv.getString(HOW_KEY);
  const preferred = gentle || seatedOnly ? 'flare' : isHow(saved) ? saved : zones.length ? 'aching' : 'first_steps';
  const how = mode === 'home' ? homeChoice(choices, preferred, access)
    : mode === 'stack' ? choice : morningReminder ? 'first_steps' : isHow(requested) ? requested : 'aching';
  const session = choices.find((entry) => entry.key === how)!.session;
  const locked = sessionLocked(session, access);
  const first = session.steps[0];
  const initialSide = first.fixedSide ?? (first.switchAtHalf ? sideAt(0, first.seconds).side : null);
  const direction = initialSide ? t(`player.side.${sideRole(first.exerciseId)}.${initialSide}`) : null;
  const minutes = Math.max(1, Math.round(session.seconds / 60));
  const protocol = session.pick.kind === 'protocol' ? PROTOCOLS_BY_ID[session.pick.id] : null;
  const title = protocol != null ? t(protocol.titleKey) : t('relief.card.zonesTitle');
  const meta =
    session.position === 'in_bed'
      ? t('relief.card.metaIn_bed', { minutes })
      : session.position === 'seated'
        ? t('relief.card.metaSeated', { minutes })
        : session.position === 'standing'
          ? t('relief.card.metaStanding', { minutes })
          : t('relief.card.metaAny', { minutes });

  const start = () => {
    if (urgent || dayOne || routine) return;
    if (locked) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine');
      else router.push('/offer');
      return;
    }
    if (mode !== 'home' && !morningReminder) kv.set(HOW_KEY, how);
    if (mode === 'card') acknowledgePainRule();
    if (morningReminder && protocol?.id === 'first_steps') track('first_step_session_started', { from: 'notification' });
    const steps = timedPlaylist(session.steps);
    if (!dayOneDone()) {
      setDayOne(startFirstSession(steps, minutes, looking));
      track('relief_started', { free_once: true });
      return;
    }
    track('relief_started', { free_once: false });
    setRoutine({
      routineId: protocol?.id,
      title,
      cue: protocol != null ? t(protocol.cueKey) : undefined,
      minutes,
      steps,
      free: session.free,
      everyone: session.everyone,
      feedback: true,
    });
  };

  const finished = ({ finished: completed } = { finished: true }) => {
    if (completed && morningReminder && protocol?.id === 'first_steps') track('first_step_session_completed');
    setDayOne(null);
    setRoutine(null);
    if (mode !== 'home') router.dismissTo('/');
  };

  const player = (
    <>
      <DayOneSession run={dayOne} onClose={finished} />
      {routine != null && <RoutinePlayer routine={routine} onClose={() => setRoutine(null)} onFinished={finished} />}
    </>
  );
  return { session, zones, how, meta, direction, choices, choice, choose, start, urgent, locked, firstDone, finished, player };
}
