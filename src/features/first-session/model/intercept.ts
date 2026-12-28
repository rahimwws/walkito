import { getPerson, requestDoctorWarning, stopHeld } from '@/entities/programme';
import { askForPlans, purchases, type PlansAskedFrom } from '@/entities/purchase';

export function interceptProgramme(from: PlansAskedFrom, target?: Parameters<typeof askForPlans>[1]) {
  const person = getPerson();
  if (!person) return false;
  if (stopHeld(person)) {
    requestDoctorWarning();
    return true;
  }
  if (purchases.entitled()) return false;
  askForPlans(from, target);
  return true;
}
