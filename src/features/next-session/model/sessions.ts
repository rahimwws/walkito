import { refresh, type PlannedItem } from '@/entities/notifications';
import { gentleDayToday, sessions, todayKey } from '@/entities/program';
import { getPerson, stopHeld } from '@/entities/programme';
import { formatProtocolDuration, PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { urgentStop } from '@/entities/relief/safety';
import { getLanguage, translatorFor } from '@/shared/lib/i18n';

import { sessionLimits } from '../limits';
import { reminderAccess } from './access';
import { resolveMoment } from './resolve';
import { prepareNextAsk, timetable } from './store';
import { completedOn, isMoment, occurrences, type Moment } from './timetable';

export function stopped() {
  const person = getPerson();
  return person ? stopHeld(person) : urgentStop(reminderAccess().intake);
}

export function scheduledSession(moment: Moment, at: number, { intake, zones, entitled, looking } = reminderAccess()) {
  const limits = sessionLimits(intake, at);
  return resolveMoment(moment, {
    entitled, looking, zones, urgent: urgentStop(intake), gentle: gentleDayToday(at, intake),
    seatedOnly: limits.seatedOnly, avoidLoad: limits.avoidLoad,
  }, { ...limits, achilles: zones.includes('achilles'), side: intake?.side });
}

let justFinished: { date: string; id: string } | null = null;

export function noteRoutineFinished(id: string | undefined, date: string) {
  justFinished = id ? { date, id } : null;
  if (getPerson()) {
    prepareNextAsk();
    void refresh();
  } else if (!timetable()) prepareNextAsk();
  else if (id) void refresh();
}

export function finishedMoment() {
  const id = justFinished?.id;
  return isMoment(id) ? id : null;
}

export function alreadyFinished(moment: Moment, id: string, date: string) {
  const matches = (key?: string) => key === moment || key === id;
  return (justFinished?.date === date && matches(justFinished.id)) ||
    completedOn(sessions(), moment, id, date);
}

export function sessionWindow(now: number, days: number) {
  const schedule = timetable();
  const items: PlannedItem[] = [];
  if (!schedule) return { items, quietToday: false };
  if (stopped()) return { items, quietToday: true };
  const { moment } = schedule;
  const today = scheduledSession(moment, now);
  const quietToday = schedule.days.includes(new Date(now).getDay()) &&
    alreadyFinished(moment, today?.id ?? moment, todayKey(now));
  const t = translatorFor(getLanguage());
  for (const { start, fire } of occurrences(schedule, now, days)) {
    const selected = scheduledSession(moment, start, reminderAccess(start));
    if (!selected || alreadyFinished(moment, selected.id, todayKey(start))) continue;
    const date = new Date(fire);
    items.push({
      kind: 'session', moment, dateKey: todayKey(fire), at: date.getHours() * 60 + date.getMinutes(),
      title: t(selected.id === 'aching' ? 'relief.card.zonesTitle' : PROTOCOLS_BY_ID[selected.id].titleKey),
      body: t('quick.startDuration', { duration: formatProtocolDuration(t, selected.session.seconds) }),
    });
  }
  return { items, quietToday };
}

export function sessionTarget(value: unknown, now = Date.now()) {
  if (!isMoment(value) || timetable()?.moment !== value) return null;
  const selected = scheduledSession(value, now);
  if (!selected || alreadyFinished(value, selected.id, todayKey(now))) return null;
  return value === 'first_steps' ? 'first_steps_reminder' : value;
}
