import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { routineLocked, type Protocol } from '@/entities/protocols';
import { getIntake } from '@/entities/profile';
import { gentleDayToday, useLogsVersion, usePlanVersion } from '@/entities/program';
import { stopHeld, usePerson } from '@/entities/programme';
import { urgentStop } from '@/entities/relief/safety';
import { interceptProgramme } from '@/features/first-session';
import { sessionLimits } from '@/features/next-session/limits';
import { useT } from '@/shared/lib/i18n';

/**
 * Whether today's score (6/10 or more) pauses this routine. The flare routine
 * is the one for exactly that day and never pauses. A Rest day saved in an
 * older version is not read here: it has no switch left to undo it.
 */
function pausedToday(protocol: Protocol | null): boolean {
  const intake = getIntake();
  if (urgentStop(intake)) return true;
  if (protocol?.position === 'standing') {
    const { seatedOnly, avoidLoad } = sessionLimits(intake);
    if (seatedOnly || (avoidLoad && (protocol.id !== 'post_run' || protocol.steps[0].exerciseId === 'heel_raise_seated'))) return true;
  }
  return protocol != null && protocol.id !== 'flare' && gentleDayToday(Date.now(), intake);
}

/**
 * What the routine page's Start does, and whether it is running.
 *
 * Locked (a paid routine, no access) is answered with the standard paywall: a
 * tap on Start is a clear intent to buy. Except for somebody whose subscription
 * ended and who is browsing read-only: `/offer` is not a route for them (the
 * root guard keeps it for a first purchase), so a push would do nothing.
 * Clearing the flag brings the expiry screen back, which sells the same plans,
 * the way the session player's locked state does it.
 */
export function useStartRoutine(protocol: Protocol | null, startImmediately = false) {
  const t = useT();
  const router = useRouter();
  const entitled = useEntitled();
  const looking = useLookingAround();
  useLogsVersion();
  usePlanVersion();
  const gentle = pausedToday(protocol);

  // Looking around without buying, the free routines are locked too: only
  // Day 1 and the first-steps routine are open before a purchase.
  const person = usePerson();
  const locked = person ? !entitled && !stopHeld(person) : protocol != null && routineLocked(protocol, { entitled, looking });
  const [running, setRunning] = useState(() => !stopHeld(person) && !gentle && startImmediately && protocol?.everyone === true && !locked);

  useEffect(() => {
    if (gentle) setRunning(false);
  }, [gentle]);

  const start = () => {
    if (protocol == null || interceptProgramme('routine', { routine: protocol.id, title: t(protocol.titleKey) }) || pausedToday(protocol)) return;
    Haptics.selectionAsync();
    if (locked) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine', { routine: protocol.id, title: t(protocol.titleKey) });
      else router.push('/offer');
      return;
    }
    setRunning(true);
  };

  return { gentle, locked, running: !gentle && running, start, stop: () => setRunning(false) };
}
