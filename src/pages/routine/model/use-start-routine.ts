import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { routineLocked, type Protocol } from '@/entities/protocols';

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
export function useStartRoutine(protocol: Protocol | null) {
  const router = useRouter();
  const entitled = useEntitled();
  const looking = useLookingAround();
  const [running, setRunning] = useState(false);

  // Looking around without buying, the free routines are locked too: only
  // Day 1 and the first-steps routine are open before a purchase.
  const locked = protocol != null && routineLocked(protocol, { entitled, looking });

  const start = () => {
    if (protocol == null) return;
    Haptics.selectionAsync();
    if (locked) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine');
      else router.push('/offer');
      return;
    }
    setRunning(true);
  };

  return { locked, running, start, stop: () => setRunning(false) };
}
