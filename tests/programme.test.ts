import { expect, test } from 'bun:test';
import {
  appointments, atDay, nextOf, programmeCopy, programmeFor, programmeSteps, sessionName, sessionReminder, stopHeld,
  type Person, type Weekday,
} from '@/entities/programme';
import { PROGRAMME_SETS, PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { hasPhotos } from '@/shared/config/photos';
import { IMPACT_MOVES } from '@/shared/lib/exercise-dose';
import { trainingStage } from '@/shared/lib/strength';
import { programmeReminders, trialSession } from '@/features/next-session/model/programme-reminders';
import { basePerson, profiles } from './programme-people';

const start = new Date(2026, 11, 28, 5).getTime();
const days: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
const runner = profiles[0].person;
const session = (p: Person, id: Parameters<typeof programmeSteps>[1], level = 0) =>
  programmeSteps(p, id, start, level).map(s => s.exerciseId);

for (const example of profiles) {
  test(`${example.id}: sessions, Home order, free session and price copy`, () => {
    const plan = programmeFor(example.person);
    expect(plan.sessions.map(s => s.id)).toEqual([...example.sets]);
    expect(plan.tiles).toEqual([...example.tiles]);
    expect(plan.free.id).toBe(example.free);
    expect(programmeCopy(plan, 'ru', start).title).toBe(example.title);
    for (const language of ['ru', 'en'] as const) {
      const copy = programmeCopy(plan, language, start);
      expect(JSON.stringify(copy)).not.toMatch(/\{\w+\}/);
      expect(copy.proof.every(p => p.url.startsWith('https://') && p.text.length > 0)).toBe(true);
    }
  });
}

test('500 generated profiles: real moves, equipment, pain limits, free duration and rest days', () => {
  let seed = 690;
  function pick<T>(choices: readonly T[]) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return choices[Math.floor(seed / 4294967296 * choices.length)];
  }
  for (let i = 0; i < 500; i++) {
    const template = pick(profiles).person;
    const active = days.filter(() => pick([true, false])) as Weekday[];
    const p: Person = {
      ...template,
      sportAt: !template.sport ? null : !active.length ? 'varies' : { days: active, minutes: pick([0, 420, 1140]) },
      where: pick([[], ['inner_ankle'], ['heel'], ['achilles'], ['arch', 'achilles'], ['toes']] as const),
      safety: pick([['none'], ['numb'], []] as const),
      firstPain: pick([null, 0, 3, 5, 6, 10]), felt: pick(['worse', 'same', null] as const),
      kit: pick([null, [], ['band'], ['step', 'ball']] as const),
      raises: pick([null, 0, 9, 10, 20, 21, 35]), strengthDays: pick([1, 2, 3] as const),
      minutes: pick([null, 2, 5, 10] as const),
    };
    const plan = programmeFor(p);
    expect(plan.sessions.length).toBeGreaterThan(0);
    if (p.minutes === 2) expect(plan.sessions).toHaveLength(1);
    const seconds = plan.free.steps.reduce((n, s) => n + s.seconds, 0);
    expect(seconds).toBeGreaterThanOrEqual(100);
    expect(seconds).toBeLessThanOrEqual(130);
    const strength = plan.sessions.find(s => s.role === 'strength');
    if (p.sport && p.sport !== 'gym' && active.length < 7) {
      expect(strength?.days?.some(d => active.includes(d)) ?? false).toBe(false);
    }
    for (const steps of [plan.free.steps, ...plan.tiles.map(id => programmeSteps(p, id, start, 2))]) {
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) {
        const id = step.exerciseId;
        expect(hasPhotos(id)).toBe(true);
        if (!p.kit?.includes('ball')) expect(id).not.toBe('foot_roll');
        if (p.where.includes('achilles')) expect(id).not.toMatch(/calf_stretch|heel_raise_step/);
        if (p.where.length || p.safety.includes('numb')) expect(IMPACT_MOVES.has(id)).toBe(false);
        if ((p.firstPain ?? 0) >= 6 || p.safety.includes('numb')) expect(id).toMatch(/seated|massage|foot_roll/);
      }
    }
  }
});

test('starting load and six personal sets grow only with comfortable sessions', () => {
  expect(PROGRAMME_SETS.map(id => PROTOCOLS_BY_ID[id].id)).toEqual([...PROGRAMME_SETS]);
  expect(session({ ...runner, runGoal: 'back' }, 'pre_run')).toEqual(['march_heel_raise', 'ankle_rocks']);
  expect(session({ ...runner, raises: 9 }, 'strength')[0]).toBe('heel_raise_double');
  expect(session({ ...runner, kit: [] }, 'strength')[0]).toBe('heel_raise_plain');
  expect(programmeSteps({ ...runner, raises: 21 }, 'strength', start)[0].dose).toMatchObject({ reps: 8, sets: 3, addWeight: true });
  expect(programmeSteps({ ...runner, raceDate: '2027-01-23' }, 'strength', start)[0].dose?.sets).toBe(2);
  expect(session(basePerson, 'strength_start', 2)).toContain('heel_raise_towel');
  expect(session(basePerson, 'balance', 1)).toContain('balance_pillow');
  expect(session({ ...basePerson, toe: 'yes' }, 'foot_balance')).toContain('short_foot_double');
  expect(session({ ...basePerson, kit: ['band'], flatNow: 'roll' }, 'foot_balance', 2)).toContain('band_inversion');
  const log = days.map(date => ({ date: String(date), feedback: 'ok' as const, inSessionPain: null }));
  expect(trainingStage(log, 4)).toBe(2);
  expect(trainingStage(log, 5)).toBe(0);
  expect(trainingStage([...log.slice(0, 2), { ...log[2], feedback: 'hard' }], 3)).toBe(0);
  expect(trainingStage([...log.slice(0, 2), { ...log[2], inSessionPain: 6 }], 3)).toBe(0);
});

test('calendar reacts to a morning session, seven training days, a race and changing days', () => {
  const evening = programmeFor({ ...profiles[2].person, where: ['arch'], wakeAt: 420 });
  expect(nextOf(evening, atDay(start, 2, 400))?.session.id).toBe('first_steps');
  expect(nextOf(evening, atDay(start, 2, 900))?.session.id).toBe('pre_run_calm');
  expect(sessionName(evening, 'pre_run_calm', 'ru')).toBe('Перед футболом, спокойно');
  const daily = programmeFor({ ...runner, sportAt: { days, minutes: 420 } });
  expect(daily.sessions[1].days).toHaveLength(2);
  expect(daily.sessions[1].at).toBeGreaterThan(420);
  expect(programmeCopy(daily, 'ru', start).sub).toContain('после');
  const varying = programmeFor({ ...runner, sportAt: 'varies' });
  expect(JSON.stringify(programmeCopy(varying, 'ru', start))).not.toMatch(/Вт,|Пн,|7:00/);
  for (const [date, phrase] of [['2027-02-07', '41 день'], ['2027-02-08', '42 дня'], ['2027-02-11', '45 дней']]) {
    expect(programmeCopy(programmeFor({ ...runner, raceDate: date }), 'ru', start).words).toContain(phrase);
  }
  expect(programmeCopy(programmeFor(runner), 'ru', atDay(start, 42)).words).not.toContain('До старта');
  expect(appointments(programmeFor({ ...runner, raceDate: '2027-01-02' }), start, start)).toHaveLength(0);
  expect(session({ ...runner, where: ['heel'] }, 'pre_run_calm')).toEqual(['ankle_rocks', 'heel_raise_double', 'fascia_stretch']);
  expect(programmeFor({ ...profiles[7].person, job: 'home' }).tiles).not.toContain('at_work');
});

const schedule = {
  started: start, now: start, days: 6, language: 'ru' as const, free: 'old' as const, finishedAt: null,
  entitled: () => true, done: () => false, minutes: () => 2,
};

test('strength starts on specific non-adjacent days, without a second alternating filter', () => {
  const care = programmeFor(profiles[6].person);
  const work = programmeFor(profiles[7].person);
  const run = programmeFor({ ...profiles[1].person, sportAt: { days: [2, 3, 4, 6, 0], minutes: 540 } });
  expect(run.sessions.find(s => s.id === 'strength_start')?.days).toEqual([1, 5]);
  expect(programmeCopy(run, 'ru', start).sessions.at(-1)?.moment).toBe('Пн, Пт · Со второй недели');
  for (const p of [care, work]) {
    expect(p.sessions.find(s => s.id === 'strength_start')?.days).toEqual([1, 3, 5]);
    expect(JSON.stringify(programmeCopy(p, 'ru', start))).not.toMatch(/через день/i);
    expect(JSON.stringify(programmeCopy(p, 'en', start))).not.toMatch(/every other day/i);
    for (let i = 0; i < 21; i++) {
      const expected = (p === care || i >= 7) && [0, 2, 4].includes(i % 7);
      expect(appointments(p, atDay(start, i), start).some(a => a.session.id === 'strength_start')).toBe(expected);
    }
  }
  expect(programmeCopy(work, 'ru', start).lines[0]).toContain('Пн–Пт в 13:00');
  expect(programmeCopy(work, 'en', start).lines[0]).toContain('Mon–Fri at 13:00');
  expect(programmeCopy(care, 'ru', start).why).toContain('Растяжку уже пробовали: сила на неделю раньше');
  expect(programmeCopy(programmeFor(runner), 'ru', start).why).toContain('14 подъёмов: на одной ноге, 3×8');
});

test('flat and other: five minutes gives only foot balance, ten adds strength twice', () => {
  for (const came of ['flat', 'other'] as const) {
    const person = { ...profiles[8].person, came };
    const short = programmeFor({ ...person, minutes: 5 });
    expect(short.sessions.map(s => s.id)).toEqual(['foot_balance']);
    expect(programmeCopy(short, 'en', start).sub).not.toContain('strength');
    const long = programmeFor({ ...person, minutes: 10 });
    expect(long.sessions.map(s => s.id)).toEqual(['foot_balance', 'strength']);
    expect(long.sessions[1].days).toHaveLength(2);
  }
});

test('the reminder example is the reminder sent, with the actual duration', () => {
  for (const { person } of profiles) {
    const p = programmeFor(person);
    for (const language of ['ru', 'en'] as const) {
      const reminders = programmeReminders(p, { ...schedule, language, minutes: (s, day) =>
        Math.round(programmeSteps(person, s.id, day).reduce((sum, step) => sum + step.seconds, 0) / 60) });
      const session = p.sessions[0];
      const sent = reminders.find(r => r.moment === session.id);
      expect(sent).toBeDefined();
      expect(sessionReminder(p, session, language)).toEqual({ title: sent!.title, text: sent!.body });
    }
  }
  const running = programmeFor(runner);
  const morning = programmeFor(profiles[6].person);
  expect(sessionReminder(running, running.sessions[0], 'ru')).toEqual({
    title: 'Пробежка через 15 минут', text: 'Разминка на 2 минуты готова.',
  });
  expect(sessionReminder(morning, morning.sessions[0], 'ru')).toEqual({
    title: 'Доброе утро', text: 'Две минуты до первого шага.',
  });
  const both = programmeFor({ ...profiles[6].person, side: 'both' });
  expect(sessionReminder(both, both.sessions[0], 'ru').text).toContain('5 минут');
});

test('a week of appointments and the real Saturday session on the trial reminder', () => {
  const weekly = [runner, profiles[2].person, profiles[6].person].map(person =>
    programmeReminders(programmeFor(person), schedule).map(item => `${item.dateKey.slice(-2)} ${item.at} ${item.moment}`));
  expect(weekly).toEqual([
    ['28 420 strength', '29 405 pre_run', '31 405 pre_run', '01 420 strength', '02 405 pre_run'],
    ['28 1140 strength', '29 1140 balance', '30 1110 pre_football', '31 1140 strength', '01 1140 balance', '02 1110 pre_football'],
    ['28 420 first_steps', '29 420 first_steps', '30 420 first_steps', '31 420 first_steps',
      '01 420 first_steps', '02 420 first_steps', '03 420 first_steps'],
  ]);
  const work = programmeReminders(programmeFor(profiles[7].person), { ...schedule, started: atDay(start, -7) });
  expect(work.filter(s => s.dateKey === '2026-12-28').map(s => s.moment)).toEqual(['first_steps', 'at_work']);
  expect(trialSession(programmeFor(runner), atDay(start, 5), start, 'ru')).toBe('Перед пробежкой');
});

test('reminders respect completion, consent, danger, and finite free/tip windows', () => {
  for (const danger of ['fall', 'pop', 'diabetes', 'calf'] as const) {
    const person = { ...runner, safety: [danger] };
    expect(stopHeld(person)).toBe(true);
    expect(stopHeld({ ...person, doctorChecked: true })).toBe(false);
    expect(programmeReminders(programmeFor(person), schedule)).toEqual([]);
  }
  expect(programmeReminders(programmeFor({ ...runner, reminders: false }), schedule)).toEqual([]);
  expect(programmeReminders(programmeFor(runner), { ...schedule, done: () => true })).toEqual([]);
  const waiting = { ...schedule, entitled: () => false, free: 'ready' as const };
  expect(programmeReminders(programmeFor(runner), waiting).map(i => i.moment)).toEqual(['p_free', 'p_free']);
  expect(programmeReminders(programmeFor(runner), { ...waiting, now: atDay(start, 5) })).toEqual([]);
  const tips = programmeReminders(programmeFor(runner), { ...waiting, free: 'used', finishedAt: start });
  expect(tips.map(i => i.dateKey)).toEqual(['2026-12-29', '2026-12-31', '2027-01-04']);
  expect(new Set(tips.map(i => i.body)).size).toBe(3);
});
