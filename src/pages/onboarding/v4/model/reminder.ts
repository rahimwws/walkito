import { appointments, atDay, reminderCategory, sessionReminder, type Programme } from '@/entities/programme';
import type { Language } from '@/shared/lib/i18n';

const timing = {
  run: 'start.push.0.text',
  game: 'start.push.1.text',
  gym: 'start.push.2.text',
  break: 'start.push.3.text',
  morning: 'start.push.4.text',
  default: 'start.push.text',
} as const;

export function reminderExample(programme: Programme, language: Language, now = Date.now()) {
  const upcoming = Array.from({ length: 9 }, (_, i) => atDay(now, i))
    .flatMap((day) => appointments(programme, day, now))
    .filter(({ start }) => start > now);
  const moment =
    upcoming.find(
      ({ session, start }) =>
        (session.role === 'before' || session.role === 'break') &&
        !upcoming.some((a) => a.start === start && a.session.role === 'morning'),
    ) ??
    upcoming.find(({ session }) => session.role === 'morning' || session.role === 'evening' || session.role === 'foot') ??
    upcoming[0];
  if (!moment) return null;
  const { session, start } = moment;
  return { ...sessionReminder(programme, session, language), start, timing: timing[reminderCategory(session)] };
}
