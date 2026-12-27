import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useIntake } from '@/entities/profile';
import { gentleDayToday, useLogsVersion, usePlanVersion } from '@/entities/program';
import { PROTOCOLS_BY_ID } from '@/entities/protocols';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { urgentStop } from '@/entities/relief/safety';
import { dayOneDone, startFirstSession, type DayOneRun } from '@/features/first-session';
import { HOW_KEY, useZones } from '@/features/selected-zones';
import { sessionLimits } from '@/features/session-limits';
import { track } from '@/shared/lib/analytics';
import { sideRole } from '@/shared/lib/exercise-motion';
import { useT } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { DayOneSession } from '@/widgets/day-one-session';
import { RoutinePlayer, timedPlaylist, type PlayableRoutine } from '@/widgets/routine-player';
import { acknowledgePainRule, sideAt } from '@/widgets/session-player';

import { RELIEF_HOWS, reliefFor, type ReliefHow } from '../model/pick';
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
  const urgent = urgentStop(intake);
  const zones = useZones();
  const limits = { ...sessionLimits(intake), side: intake?.side, achilles: zones.includes('achilles') };
  const { seatedOnly, avoidLoad } = limits;
  const gentle = gentleDayToday(Date.now(), intake);
  const entitled = useEntitled();
  const looking = useLookingAround();

  const [choice, choose] = useState<ReliefHow>(gentle || seatedOnly ? 'flare' : 'first_steps');

  const [dayOne, setDayOne] = useState<DayOneRun | null>(null);
  const [routine, setRoutine] = useState<PlayableRoutine | null>(null);

  const morningReminder = mode === 'card' && requested === 'first_steps_reminder';
  const choices = RELIEF_HOWS.map((key) => ({
    key,
    session: sessionOf(reliefFor({ how: key, zones, seatedOnly, gentle, avoidLoad, morningReminder }), limits),
  }));
  const firstDone = dayOneDone();
  const access = { entitled, looking, firstDone };
  const saved = kv.getString(HOW_KEY);
  const preferred = gentle || seatedOnly ? 'flare' : isHow(saved) ? saved : zones.length ? 'aching' : 'first_steps';
  const how = mode === 'home' ? homeChoice(choices, preferred, access)
    : mode === 'stack' ? choice : morningReminder || requested === 'starter' ? 'first_steps' : isHow(requested) ? requested : 'aching';
  const selected = choices.find((entry) => entry.key === how)!.session;
  const starter = !firstDone && !zones.length && how === 'first_steps'
    && (requested === 'starter' || (mode === 'home' && !isHow(saved)));
  const session = starter ? sessionOf(selected.pick, { ...limits, starter }) : selected;
  const target = starter ? 'starter' as const : how;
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
    if (mode !== 'home' && !morningReminder && !starter) kv.set(HOW_KEY, how);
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
      cue: protocol != null && !(limits.achilles && protocol.id === 'post_run') ? t(protocol.cueKey) : undefined,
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
  return { session, zones, how, target, meta, direction, choices, choice, choose, start, urgent, locked, firstDone, finished, player };
}
