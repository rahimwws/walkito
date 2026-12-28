import { todayKey } from '@/entities/program';
import {
  appointmentEnd, appointments, atDay, dayNumber, sessionName, stopHeld, type Programme, type RoutineDone, type SessionId, type Weekday,
} from '@/entities/programme';
import { translatorFor, type Language } from '@/shared/lib/i18n';
import type { WidgetDay, WidgetProps } from '../ui/daily-widget';

type Outlook = {
  programme: Programme;
  started: number;
  completed: ReadonlySet<string>;
  done: RoutineDone;
  hero: (now: number) => { id: SessionId; start: number | null; minutes: number };
};

export type GetOutlook = () => Outlook | null;
export type WidgetEntry = { date: Date; props: WidgetProps };

export function programmeTimeline(
  outlook: Outlook, now: number, url: string, language: Language, free: boolean, days: number,
): WidgetEntry[] {
  const { programme, completed, started, done } = outlook;
  if (stopHeld(programme.person)) return [{ date: new Date(now), props: { url } }];
  const t = translatorFor(language);
  const weekday = (at: number) => t(`programme.day.${new Date(at).getDay() as Weekday}`);
  const detail = (at: number, start: number | null, minutes: number) => {
    if (start == null) return t('home.chipMinutes', { count: minutes });
    const time = new Date(start).toTimeString().slice(0, 5);
    const offset = dayNumber(start) - dayNumber(at);
    const date = offset === 0 ? t('paymentCare.today', { date: time })
      : offset === 1 ? t('v3.reveal.tomorrow', { time })
      : t('programme.at', { days: weekday(start), time });
    return t('tomorrowCare.summary', { date, minutes });
  };
  const entries: WidgetEntry[] = [];
  for (let i = 0; i <= days; i++) {
    const day = atDay(now, i);
    const todayIndex = (new Date(day).getDay() + 6) % 7;
    const week = Array.from({ length: 7 }, (_, index): WidgetDay => {
      const at = atDay(day, index - todayIndex);
      const due = index >= todayIndex && appointments(programme, at, started, done).length > 0;
      const state = completed.has(todayKey(at)) ? 'done' : !due ? 'off' : index === todayIndex ? 'today' : 'future';
      return { label: weekday(at), state };
    });
    const from = Math.max(day, now);
    const changes = appointments(programme, day, started, done).map(a => appointmentEnd(a) + 1000)
      .filter(at => at > from && at < atDay(day, 1));
    let previous = '';
    for (const at of [from, ...changes.sort((a, b) => a - b)]) {
      const hero = free ? { id: programme.free.id, start: null, minutes: 2 } : outlook.hero(at);
      const name = sessionName(programme, hero.id, language);
      const when = detail(at, hero.start, hero.minutes);
      if (previous === name + when) continue;
      previous = name + when;
      entries.push({ date: new Date(at), props: { url, session: { name, when }, week, todayIndex } });
    }
  }
  entries.push({ date: new Date(atDay(now, days + 1)), props: { url } });
  return entries;
}
