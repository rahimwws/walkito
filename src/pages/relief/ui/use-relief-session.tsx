import { usePerson, stopHeld } from '@/entities/programme';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useIntake } from '@/entities/profile';
import { gentleDayToday, useLogsVersion, usePlanVersion } from '@/entities/program';
import { formatProtocolDuration, PROTOCOLS_BY_ID } from '@/entities/protocols';
import { stopHeld, usePerson } from '@/entities/programme';
import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { urgentStop } from '@/entities/relief/safety';
import { dayOneDone, interceptProgramme, startFirstSession, type DayOneRun } from '@/features/first-session';
import { RELIEF_HOWS, homeChoice, momentLabel, reliefFor, sessionLocked, sessionOf, useHomeMoment, type ReliefHow } from '@/features/next-session';
import { sessionLimits } from '@/features/next-session/limits';
import { HOW_KEY, useZones } from '@/features/next-session/zones';
import { track } from '@/shared/lib/analytics';
import { sideRole } from '@/shared/lib/exercise-motion';
import { useT } from '@/shared/lib/i18n';
import { kv } from '@/shared/lib/storage';
import { useStrengthVersion } from '@/shared/lib/strength';
import { DayOneSession } from '@/widgets/day-one-session';
import { RoutinePlayer, timedPlaylist, type PlayableRoutine } from '@/widgets/routine-player';
import { acknowledgePainRule, sideAt } from '@/widgets/session-player';

function isHow(value: unknown): value is ReliefHow {
  return typeof value === 'string' && (RELIEF_HOWS as readonly string[]).includes(value);
}

export function useReliefSession(mode: 'home' | 'stack' | 'card', requested?: string, reminder = false) {
  const t = useT();
  const router = useRouter();
  const intake = useIntake();
  usePlanVersion();
  useLogsVersion();
  useStrengthVersion();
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

  const scheduled = useHomeMoment(mode === 'home');
  const morningReminder = mode === 'card' && requested === 'first_steps_reminder';
  const choices = RELIEF_HOWS.map((key) => ({
    key,
    session: sessionOf(reliefFor({ how: key, zones, seatedOnly, gentle, avoidLoad, morningReminder: morningReminder || scheduled === 'first_steps' }), limits),
  }));
  const person = usePerson();
  const firstDone = !!person || dayOneDone();
  const access = { entitled, looking, firstDone };
  const saved = kv.getString(HOW_KEY);
  const preferred = gentle || seatedOnly ? 'flare' : isHow(saved) ? saved : zones.length ? 'aching' : 'first_steps';
  const how = mode === 'home' ? scheduled ?? homeChoice(choices, preferred, access)
    : mode === 'stack' ? choice : morningReminder || requested === 'starter' ? 'first_steps' : isHow(requested) ? requested : 'aching';
  const selected = choices.find((entry) => entry.key === how)!.session;
  const starter = !scheduled && !firstDone && !zones.length && how === 'first_steps'
    && (requested === 'starter' || (mode === 'home' && !isHow(saved)));
  const session = starter ? sessionOf(selected.pick, { ...limits, starter }) : selected;
  const target = starter ? 'starter' as const : how;
  const locked = person ? !entitled && !stopHeld(person) : sessionLocked(session, access);
  const first = session.steps[0];
  const initialSide = first.fixedSide ?? (first.switchAtHalf ? sideAt(0, first.seconds).side : null);
  const direction = initialSide ? t(`player.side.${sideRole(first.exerciseId)}.${initialSide}`) : null;
  const minutes = Math.max(1, Math.round(session.seconds / 60));
  const protocol = session.pick.kind === 'protocol' ? PROTOCOLS_BY_ID[session.pick.id] : null;
  const routineId = protocol?.id ?? 'aching';
  const title = protocol != null ? t(protocol.titleKey) : t('relief.card.zonesTitle');
  const homeTitle = scheduled && !protocol && zones.length === 1 ? momentLabel(t, scheduled, zones) : title;
  const duration = scheduled || reminder ? formatProtocolDuration(t, session.seconds) : null;
  const meta = duration != null
    ? session.position == null ? duration : t('nextSession.detail', {
        duration, position: t(session.position === 'in_bed' ? 'quick.inBed' : `quick.${session.position}`),
      })
    : session.position === 'in_bed'
      ? t('relief.card.metaIn_bed', { minutes })
      : session.position === 'seated'
        ? t('relief.card.metaSeated', { minutes })
        : session.position === 'standing'
          ? t('relief.card.metaStanding', { minutes })
          : t('relief.card.metaAny', { minutes });

  const start = () => {
    if (interceptProgramme('routine', { routine: routineId, title })) return;
    if (urgent || dayOne || routine) return;
    if (locked) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine', { routine: how, title: t(`relief.how.${how}`) });
      else router.push('/offer');
      return;
    }
    if (mode !== 'home' && !morningReminder && !starter && !reminder) kv.set(HOW_KEY, how);
    if (mode === 'card') acknowledgePainRule();
    if (morningReminder && protocol?.id === 'first_steps') track('first_step_session_started', { from: 'notification' });
    const steps = timedPlaylist(session.steps);
    if (!firstDone) {
      setDayOne({ ...startFirstSession(steps, minutes, looking), routineId });
      track('relief_started', { free_once: true });
      return;
    }
    track('relief_started', { free_once: false });
    setRoutine({
      routineId,
      title,
      cue: protocol != null && !(limits.achilles && protocol.id === 'post_run') ? t(protocol.cueKey) : undefined,
      minutes,
      steps,
      free: session.free,
      everyone: session.everyone,
      feedback: true,
    });
  };

  const completed = () => {
    if (morningReminder && protocol?.id === 'first_steps') track('first_step_session_completed');
  };
  const finished = () => {
    setDayOne(null);
    setRoutine(null);
    if (mode !== 'home') router.dismissTo('/');
  };

  const player = (
    <>
      <DayOneSession run={dayOne} onCompleted={completed} onClose={finished} />
      {routine != null && <RoutinePlayer routine={routine} onCompleted={completed} onClose={() => setRoutine(null)} onFinished={finished} />}
    </>
  );
  return { session, zones, how, target, meta, direction, choices, choice, choose, start, urgent, locked, firstDone, finished, player, scheduled, title: homeTitle };
}
