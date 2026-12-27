import { PRIORITY } from './ladder';
import { blockedReason, pauseStatus, type DeliveryState } from './limits';
import type { PlannedItem } from './scheduler';

export function personalWindow(items: PlannedItem[], delivery: DeliveryState, reserved: readonly string[]) {
  let projected = delivery;
  return items.filter(({ dateKey, at }) => {
    if (reserved.includes(dateKey) || pauseStatus(projected, dateKey) !== 'running' ||
      blockedReason(projected, dateKey, PRIORITY.session, at)) return false;
    projected = { ...projected, sentOn: [...projected.sentOn, dateKey] };
    return true;
  });
}

export function preferPersonal(personal: PlannedItem[], general: PlannedItem[]) {
  const dates = new Set(personal.map(item => item.dateKey));
  return [...personal, ...general.filter(item => !dates.has(item.dateKey))];
}
