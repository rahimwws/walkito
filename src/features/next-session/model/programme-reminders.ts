import type { PlannedItem } from '@/entities/notifications';
import { todayKey } from '@/entities/program';
import {
  appointments, atDay, dayNumber, sessionName, stopHeld,
  type Programme, type ProgrammeSession,
} from '@/entities/programme';
import type { FreeSession } from '@/entities/purchase';
import { translatorFor, type Language } from '@/shared/lib/i18n';

type Options = {
  started: number;
  now: number;
  days: number;
  language: Language;
  entitled: (at: number) => boolean;
  done: (id: string, day: number) => boolean;
  free: FreeSession;
  finishedAt: number | null;
  minutes: (session: ProgrammeSession, day: number) => number;
};

function category(s: ProgrammeSession) {
  if (s.role === 'before') return s.lead === 15 ? 'run' : s.lead === 20 ? 'gym' : 'game';
  if (s.role === 'break') return 'break';
  return s.id === 'first_steps' ? 'morning' : 'default';
}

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
      const list = appointments(programme, day, started);
      for (const { session, start } of list) {
        const morning = session.role === 'morning';
        if (!morning && list.some(a => a.start === start && a.session.role === 'morning')) continue;
        if (used.has(morning)) continue;
        used.add(morning);
        if (start <= now || !entitled(start) || done(session.id, day)) continue;
        const key = category(session);
        const name = sessionName(programme, session.id, language);
        const duration = options.minutes(session, day);
        const minutes = t('quick.minutes', { count: duration });
        const title = key === 'default' ? t('programme.push.session.default.title', { session: name })
          : t(`programme.push.session.${key}.title`);
        const body = key === 'default' || session.id === 'pre_run_calm' || duration !== (key === 'gym' || key === 'game' ? 3 : 2)
          ? t('programme.push.session.default.text', { minutes })
          : t(`programme.push.session.${key}.text`);
        push(start, session.id, title, body, morning);
      }
    }
    return items;
  }
  const primary = sessions.find(s => s.id === programme.free.id || s.role === 'before' && programme.free.id === 'strength') ?? sessions[0];
  if (!primary.days?.length || primary.at == null) return [];
  const key = category(primary);
  if (free === 'ready' || free === 'seated') {
    const origin = free === 'seated' && finishedAt != null ? atDay(finishedAt, 1) : started;
    let count = 0;
    for (let offset = 0; offset <= 14 && count < 2; offset++) {
      const day = atDay(origin, offset);
      const at = appointments(programme, day, started).find(a => a.session.id === primary.id)?.start;
      if (at == null || at <= origin) continue;
      count++;
      if (!done(primary.id, day)) push(at, 'p_free', t('programme.push.free.default.title'),
        t(`programme.push.free.${free === 'seated' || primary.id !== programme.free.id ? 'default' : key}.text`));
    }
  } else if (free === 'used' && finishedAt != null && dayNumber(now) <= dayNumber(finishedAt) + 7) {
    const calm = person.safety.includes('numb') || (person.firstPain ?? 0) >= 6 || person.felt === 'worse';
    for (const [i, day] of [1, 3, 7].entries()) {
      const at = atDay(finishedAt, day, primary.at - primary.lead);
      const specific = !calm && i === 0 && key !== 'default';
      const title = specific ? t(`programme.push.tip.${key}.title`) : t('programme.push.tip.default.title');
      const body = specific ? t(`programme.push.tip.${key}.text`) :
        t(i === 0 ? 'programme.push.tip.seated' : i === 1 ? 'programme.push.tip.massage' : 'programme.push.tip.toe');
      push(at, 'p_tip', title, body);
    }
  }
  return items;
}

export function trialSession(programme: Programme, at: number, started: number, language: Language) {
  const appointmentsToday = appointments(programme, at, started);
  const selected = appointmentsToday.find(a => a.session.role === 'before') ?? appointmentsToday[0];
  return selected ? sessionName(programme, selected.session.id, language) : null;
}
