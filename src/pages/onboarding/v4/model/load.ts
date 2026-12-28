import { hurtCounting, programmeFor, programmeSteps, raceDays, type Person, type Programme, type SessionId } from '@/entities/programme';
import type { Translate } from '@/shared/lib/i18n';
import { choices } from './choices';
import type { PickOf } from './flow';
import { strengthDays } from './person';

function duration(p: Person, id: SessionId, t: Translate, now: number) {
  const ongoing = p.felt === 'worse' ? { ...p, felt: null, raises: hurtCounting(p) ? 0 : p.raises } : p;
  const seconds = programmeSteps(ongoing, id, now).reduce((sum, step) => sum + step.seconds, 0);
  return t('programme.duration', { count: Math.max(1, Math.round(seconds / 60)) });
}

export function nearRace(p: Person, now = Date.now()) {
  return (raceDays(p, now) ?? Infinity) < 28;
}

export function doseText(p: Person, t: Translate, now = Date.now()) {
  return t(nearRace(p, now) ? 'start.dose.race' : 'start.dose.text', { duration: duration(p, 'strength', t, now) });
}

function frequency({ person: p, sessions }: Programme) {
  const strength = sessions.find((session) => session.role === 'strength');
  if (!strength) return 0;
  const n = strength.days?.length ?? p.strengthDays ?? (strength.id === 'strength_start' && p.minutes !== 5 ? 3 : 2);
  return n === 1 || n === 2 ? n : 3;
}

export function doseOptions(p: Person) {
  return choices.dose.filter((key) => {
    const count = strengthDays[key];
    return frequency(programmeFor({ ...p, strengthDays: count })) === count;
  });
}

export function minuteOptions(p: Person) {
  const footOnly = !p.where.length && !p.job;
  const extra = frequency(programmeFor({ ...p, minutes: 10 })) > frequency(programmeFor({ ...p, minutes: 5 }));
  return choices.minutes.filter((key) => !(key === 'm2' && footOnly) && !(key === 'm10' && !extra));
}

export function minuteLabel(p: Person, value: PickOf<'minutes'>, t: Translate, loader = false, now = Date.now()) {
  const candidate = { ...p, minutes: ({ m2: 2, m5: 5, m10: 10 } as const)[value] };
  const time = (id: SessionId) => duration(candidate, id, t, now);
  const plan = programmeFor(candidate);
  const { sessions } = plan;
  if (value === 'm2') return t('start.minutes.m2', { duration: time(sessions[0].id) });
  const count = frequency(plan);
  if (count) {
    const times = t(`programme.frequency.${count}`);
    if (p.where.length) return t('start.minutes.pain', {
      duration: t('programme.duration', { count: candidate.minutes }), frequency: times,
    });
    const strength = time('strength');
    if (loader && !p.job) return t('start.loader.foot', { duration: time('foot_balance'), strength, frequency: times });
    return t('start.minutes.foot.m10', { duration: strength, frequency: times });
  }
  if (sessions.length === 1) return t('start.minutes.foot.m5', { duration: time(sessions[0].id) });
  return t('start.minutes.m5', { first: time(sessions[0].id), second: time(sessions[1].id) });
}
