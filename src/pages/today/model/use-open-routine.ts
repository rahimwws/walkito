import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';

import { askForPlans, browsingLapsed, clearBrowsingLapsed, useEntitled, useLookingAround } from '@/entities/purchase';
import { protocolById, routineLocked, type ProtocolId } from '@/entities/protocols';
import { useT } from '@/shared/lib/i18n';

/**
 * Whether a routine is closed to her now, the rule the Exercises tab draws its
 * locks by (`routineLocked`): without access only the free ones open, and
 * looking around not even those. The first-steps routine is open to everybody.
 */
export function useRoutineLocked(): (id: ProtocolId) => boolean {
  const entitled = useEntitled();
  const looking = useLookingAround();
  return (id) => routineLocked(protocolById(id), { entitled, looking });
}

/**
 * Opens a routine's own page (`/routine/[id]`), the one place a routine
 * starts. A locked one goes where it does from the Exercises tab: the plans
 * over Home while looking around, the expiry screen for somebody browsing
 * after access ended, the paywall otherwise.
 */
export function useOpenRoutine(): (id: ProtocolId, start?: boolean) => void {
  const t = useT();
  const router = useRouter();
  const looking = useLookingAround();
  const locked = useRoutineLocked();
  return (id, start) => {
    void Haptics.selectionAsync();
    if (locked(id)) {
      if (browsingLapsed()) clearBrowsingLapsed();
      else if (looking) askForPlans('routine', { routine: id, title: t(protocolById(id).titleKey) });
      else router.push('/offer');
      return;
    }
    router.push({ pathname: '/routine/[id]', params: start ? { id, from: 'home' } : { id } });
  };
}
