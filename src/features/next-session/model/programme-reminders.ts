import type { PlannedItem } from '@/entities/notifications';
import { todayKey } from '@/entities/program';
import {
  appointments, atDay, dayNumber, reminderCategory, seated, sessionName, sessionReminder, startsInBed, stopHeld,
  type Programme, type ProgrammeSession, type RoutineDone,
} from '@/entities/programme';
import type { FreeSession } from '@/entities/purchase';
import { translatorFor, type Language } from '@/shared/lib/i18n';

type Options = {
  started: number;
  now: number;
  days: number;
  language: Language;
  entitled: (at: number) => boolean;
  done: RoutineDone;
  free: FreeSession;
  finishedAt: number | null;
  minutes: (session: ProgrammeSession, day: number) => number;
};

export function programmeReminders(programme: Programme, options: Options): PlannedItem[] {
  const { person, sessions } = programme;
  if (!person.reminders || stopHeld(person)) return [];
  const { now, days, started, language, entitled, done, free, finishedAt } = options;
  const t = translatorFor(language);
  const items: PlannedItem[] = [];
  const push = (at: number, moment: string, title: string, body: string, morning = false) => {
    if (at <= now) return;
    const date = new Date(at);
    const dateKey = todayKey(at);
    if (items.some(item => item.dateKey === dateKey && (!!item.morning === morning || item.at === date.getHours() * 60 + date.getMinutes()))) return;
    items.push({ kind: 'session', moment, dateKey, at: date.getHours() * 60 + date.getMinutes(), title, body, morning });
  };
  if (entitled(now)) {
    for (let offset = 0; offset <= days; offset++) {
      const day = atDay(now, offset);
      const used = new Set<boolean>();
      const list = appointments(programme, day, started, done);
      for (const { session, start } of list) {
        const morning = session.role === 'morning';
        if (!morning && list.some(a => a.start === start && a.session.role === 'morning')) continue;
        if (used.has(morning)) continue;
        used.add(morning);
        if (start <= now || !entitled(start) || done(session.id, day)) continue;
        const { title, text } = sessionReminder(programme, session, language, options.minutes(session, day));
        push(start, session.id, title, text, morning);
      }
    }
    return items;
  }
  const primary = sessions.find(s => s.id === programme.free.id || s.role === 'before' && programme.free.id === 'strength') ?? sessions[0];
  const fallback = !primary.days?.length || primary.at == null;
  const key = reminderCategory(primary);
  if (free === 'ready' || free === 'seated') {
    const neutral = fallback || free === 'seated' || primary.id !== programme.free.id || key === 'morning' && !startsInBed(person);
    const origin = free === 'seated' && finishedAt != null ? atDay(finishedAt, 1) : started;
    let count = 0;
    for (let offset = 0; offset <= 14 && count < 2; offset++) {
      const day = atDay(origin, offset);
      const at = appointments(programme, day, started, done).find(a => a.start > origin &&
        (fallback ? a.session.role !== 'strength' : a.session.id === primary.id))?.start;
      if (at == null) continue;
      count++;
      if (!done(primary.id, day)) push(at, 'p_free', t('programme.push.free.default.title'),
        t(`programme.push.free.${neutral ? 'default' : key}.text`));
    }
  } else if (free === 'used' && finishedAt != null && dayNumber(now) <= dayNumber(finishedAt) + 7) {
    if (primary.at == null || !primary.days?.length) return [];
    const calm = seated(person) || person.felt === 'worse' || person.where.includes('achilles');
    const weekday = new Date(finishedAt).getDay();
    const first = calm || key === 'default' || key === 'morning' ? 1
      : Math.min(...primary.days.map(day => (day - weekday + 7) % 7 || 7));
    const massage = first === 3 ? 4 : 3;
    for (let day = 1; day <= 7; day++) {
      if (day !== first && day !== massage && day !== 7) continue;
      const at = atDay(finishedAt, day, primary.at - primary.lead);
      const specific = !calm && day === first && key !== 'default';
      const title = specific ? t(`programme.push.tip.${key}.title`) : t('programme.push.tip.default.title');
      const body = specific ? t(`programme.push.tip.${key}.text`) :
        t(day === first ? 'programme.push.tip.seated' : day === massage ? 'programme.push.tip.massage' : 'programme.push.tip.toe');
      push(at, 'p_tip', title, body);
    }
  }
  return items;
}

export function trialSession(programme: Programme, at: number, started: number, language: Language, done?: RoutineDone) {
  const appointmentsToday = appointments(programme, at, started, done);
  const selected = appointmentsToday.find(a => a.session.role === 'before') ?? appointmentsToday[0];
  return selected ? sessionName(programme, selected.session.id, language) : null;
}
