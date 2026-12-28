import { expect, test } from 'bun:test';
import {
  appointments, atDay, dayNumber, loadInFourWeeks, nextOf, programmeCopy, programmeFor, programmeSteps, sessionName, sessionReminder, stopHeld,
  type Person, type Weekday,
} from '@/entities/programme';
import { PROGRAMME_SETS, PROTOCOLS_BY_ID } from '@/entities/protocols/routines';
import { hasPhotos } from '@/shared/config/photos';
import { IMPACT_MOVES } from '@/shared/lib/exercise-dose';
import { trainingStage } from '@/shared/lib/strength';
import { programmeReminders, trialSession } from '@/features/next-session/model/programme-reminders';
import { forMovement, recovery } from '@/features/next-session/model/programme-recovery';
import { exerciseById } from '@/entities/program';
import { programmeArt } from '@/pages/relief/model/programme-art';
import { basePerson, profiles } from './programme-people';

const start = new Date(2026, 11, 28, 5).getTime();
const days: Weekday[] = [1, 2, 3, 4, 5, 6, 0];
const runner = profiles[0].person;
const session = (p: Person, id: Parameters<typeof programmeSteps>[1], level = 0) =>
  programmeSteps(p, id, start, level).map(s => s.exerciseId);

test('German programme details keep nouns capitalised inside a phrase', () => {
  const copy = programmeCopy(programmeFor(runner), 'de', start);
  expect(copy.sessions[0].moment).toContain('Lauf');
  expect(copy.sessions[1].moment).toContain('Woche');
  expect(copy.why.join(' ')).toContain('auf einem Bein');
});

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
        if ((p.firstPain ?? 0) >= 6 || p.safety.includes('numb')) expect(exerciseById(id).position).toBe('seated');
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
  expect(session({ ...basePerson, where: ['heel'] }, 'strength_start', 2)).toContain('heel_raise_towel');
  expect(session(basePerson, 'strength_start', 2)).not.toContain('heel_raise_towel');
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

test('early strength cancels only the same and following local day across the calendar and reminders', () => {
  const sportAt = { days: [1, 4, 6], minutes: 480 } as const;
  const programme = programmeFor({ ...runner, sportAt });
  const monday = atDay(start, 0, 16 * 60);
  const tuesday = atDay(start, 1);
  const thursday = atDay(start, 3, 465);
  const friday = atDay(start, 4, 480);
  const done = (id: string, at: number) => dayNumber(at) === dayNumber(start) && ['pre_run', 'strength'].includes(id);
  expect(nextOf(programme, monday, start, ['pre_run'])?.start).toBe(atDay(start, 1, 480));
  expect(nextOf(programme, monday, start, ['pre_run', 'strength'])?.start).toBe(thursday);
  for (const now of [monday, tuesday]) {
    expect(nextOf(programme, now, start, done)).toMatchObject({ session: { id: 'pre_run' }, start: thursday });
    const reminders = programmeReminders(programme, { ...schedule, now, done });
    expect(reminders.slice(0, 2).map(r => [r.dateKey, r.at, r.moment])).toEqual([
      ['2026-12-31', 465, 'pre_run'], ['2027-01-01', 480, 'strength'],
    ]);
  }
  expect(trialSession(programme, tuesday, start, 'ru', done)).toBeNull();
  expect(trialSession(programme, friday, start, 'ru', done)).toBe(sessionName(programme, 'strength', 'ru'));
  const gym = programmeFor(profiles[5].person);
  for (const offset of [0, 2, 4]) {
    const at = atDay(start, offset);
    const previous = (id: string, day: number) => id === 'strength' && dayNumber(day) === dayNumber(at) - 2;
    expect(appointments(gym, at, start, previous).map(a => a.session.id)).toEqual(['pre_gym', 'strength']);
    const today = (id: string, day: number) => id === 'strength' && dayNumber(day) === dayNumber(at);
    expect(appointments(gym, at, start, today).map(a => a.session.id)).toEqual(['pre_gym']);
  }
  const once = programmeFor({ ...profiles[3].person, sportAt });
  expect(once.sessions.find(s => s.role === 'strength')?.days).toEqual([2]);
  const starter = (id: string, at: number) => id === 'strength_start' && dayNumber(at) === dayNumber(start);
  expect(appointments(once, tuesday, start, starter)).toEqual([]);
  expect(appointments(once, atDay(start, 8), start, starter)[0].session.id).toBe('strength');
  const care = programmeFor(profiles[6].person);
  const sunday = (id: string, at: number) => id === 'strength' && dayNumber(at) === dayNumber(start) - 1;
  expect(appointments(care, start, start, sunday).map(a => a.session.id)).toEqual(['first_steps']);
  expect(appointments(care, atDay(start, 2), start, sunday).map(a => a.session.id)).toContain('strength_start');
});

test('strength starts on specific non-adjacent days, without a second alternating filter', () => {
  const care = programmeFor(profiles[6].person);
  const work = programmeFor(profiles[7].person);
  const run = programmeFor({ ...profiles[1].person, sportAt: { days: [2, 3, 4, 6, 0], minutes: 540 } });
  expect(run.sessions.find(s => s.id === 'strength_start')?.days).toEqual([1, 5]);
  expect(programmeCopy(run, 'ru', start).sessions.at(-1)?.moment).toBe('Пн, Пт · со второй недели');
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

test('seated starts keep the movements specific to the session', () => {
  const p = { ...profiles[6].person, firstPain: 8 };
  expect(session(p, 'first_steps')).toEqual(['fascia_stretch']);
  expect(programmeFor(p).free.steps.map(step => step.exerciseId)).toEqual(['fascia_stretch']);
  expect(session(p, 'strength_start')).toEqual(['heel_raise_seated', 'short_foot_seated']);
  expect(session(p, 'pre_run_calm')).toEqual(['heel_raise_seated', 'fascia_stretch']);
  expect(session(p, 'at_work')).toEqual(['heel_raise_seated']);
  expect(session({ ...p, toe: 'yes' }, 'foot_balance', 2)).toEqual(['big_toe_lift', 'short_foot_seated']);
  for (const id of ['flare', 'after_shift', 'post_run'] as const) {
    expect(session(p, id)).toEqual(['sole_massage', 'fascia_stretch']);
    expect(session({ ...p, where: ['achilles'] }, id)).toEqual(['sole_massage', 'heel_raise_seated']);
  }
  expect(programmeSteps({ ...p, minutes: 2, side: 'both' }, 'first_steps', start)[0].seconds).toBe(140);
  expect(programmeFor({ ...profiles[2].person, safety: ['numb'] }).tiles).not.toContain('balance');
  const worse = programmeFor({ ...p, felt: 'worse' });
  expect(programmeCopy(worse, 'ru', start).lines).toEqual(programmeCopy(programmeFor(p), 'ru', start).lines);
  expect(programmeCopy(worse, 'ru', start).why[0]).toContain('Первые два дня без растяжки');
});

test('two consecutive comfortable sessions after the latest score lift the seated start', () => {
  const p = { ...profiles[6].person, firstPain: 8 };
  const low = [{ at: start, score: 4 }];
  const results = [1, 2].map(n => ({ completedAt: atDay(start, n), inSessionPain: null, feedback: 'ok' }));
  expect(recovery(p, low, results.slice(0, 1))).toEqual({ seated: true, latest: 4 });
  expect(recovery(p, low, results)).toEqual({ seated: false, latest: 4 });
  expect(recovery(p, [], results).seated).toBe(true);
  expect(recovery(p, low, [...results, { ...results[1], inSessionPain: 7 }]).seated).toBe(true);
  expect(recovery(p, low, [results[0], { ...results[1], feedback: 'hard' }]).seated).toBe(true);
});

test('home jobs, long days, minutes and gym goals change the actual plan', () => {
  const home = programmeFor({ ...basePerson, came: 'feet', job: 'home', minutes: 5, anyAt: { days: [1, 3, 5], minutes: 1200 } });
  expect(home.sessions.map(s => s.id)).toEqual(['after_shift', 'foot_balance']);
  expect(programmeReminders(home, schedule).map(s => s.at)).toEqual([1200, 1200, 1200]);
  expect(sessionName(home, 'after_shift', 'ru')).toBe('В конце дня');
  expect(programmeCopy(home, 'ru', start).goal).toBe('ваши дни на ногах');
  const job = programmeFor({ ...profiles[7].person, came: 'pain', hurtsWhen: 'long_day' });
  expect(programmeCopy(job, 'ru', start).words).toContain('Перерыв');
  for (const i of [1, 6, 7]) {
    for (const minutes of [5, 10] as const) {
      expect(programmeFor({ ...profiles[i].person, minutes }).sessions.find(s => s.id === 'strength_start')?.days)
        .toHaveLength(minutes === 5 ? 2 : 3);
    }
  }
  expect(session({ ...profiles[5].person, gymGoal: 'steady' }, 'strength'))
    .toEqual(['heel_raise_step', 'big_toe_press', 'single_leg_hold', 'star_reach']);
});

test('week four is the last completed raise dose after comfortable sessions', () => {
  for (const [raises, predictions] of [
    [8, ['3×8 на одной ноге', '3×12 на одной ноге', '3×11 с рюкзаком']],
    [14, ['3×11', '3×10 с рюкзаком', '3×9, рюкзак тяжелее']],
    [21, ['3×11 с рюкзаком', '3×10, рюкзак тяжелее', '3×9, рюкзак тяжелее']],
  ] as const) {
    expect([1, 2, 3].map(n => loadInFourWeeks({ ...runner, raises }, n, 'ru'))).toEqual([...predictions]);
  }
  expect(loadInFourWeeks(profiles[5].person, 3, 'ru')).toBe('3×9, гантель тяжелее');
  const soon = programmeFor({ ...runner, raceDate: '2027-01-10' });
  expect(programmeCopy(soon, 'ru', start).sessions[1].week4).toBeNull();
});

test('the days chosen for home and foot balance bound every strength appointment', () => {
  for (const came of ['feet', 'other', 'flat'] as const) {
    for (let mask = 1; mask < 128; mask++) {
      const available = days.filter((_, i) => (mask & 1 << i) !== 0);
      const p = programmeFor({ ...basePerson, came, job: came === 'feet' ? 'home' : null, minutes: 10,
        anyAt: { days: available, minutes: 1200 } });
      const foot = p.sessions.find(s => s.id === 'foot_balance')!.days!;
      const strength = p.sessions.find(s => s.id === 'strength')!.days!;
      expect(strength.every(day => available.includes(day))).toBe(true);
      expect(strength).toHaveLength(Math.min(2, available.length));
      expect(strength.filter(day => !foot.includes(day))).toHaveLength(Math.min(2, available.length - foot.length));
    }
  }
});

test('Achilles, squat and stability plans use their own exercises and sources', () => {
  const achilles = { ...profiles[6].person, where: ['achilles'] as const };
  for (const id of ['flare', 'after_shift'] as const) {
    expect(session(achilles, id)).toContain('heel_raise_seated');
    expect(session(achilles, id)).not.toContain('fascia_stretch');
  }
  const ankle = programmeFor({ ...achilles, where: ['inner_ankle'] });
  const copy = programmeCopy(ankle, 'ru', start);
  expect(copy.title).toBe('Программа для голеностопа');
  expect(copy.goal).toBe('ваши ответы');
  expect(copy.proof[1].url).toContain('dynamichealth.nhs.uk');
  expect(copy.why.join()).not.toContain('Первые шаги');
  expect(programmeCopy(programmeFor(achilles), 'ru', start).proof[0].url).toContain('40011018');
  const before = programmeFor({ ...profiles[1].person, where: ['achilles'] });
  expect(programmeSteps(before.person, 'pre_run_calm', start).map(s => [s.exerciseId, s.seconds]))
    .toEqual([['heel_raise_seated', 60], ['heel_raise_double', 60]]);
  expect(sessionReminder(before, before.sessions[1], 'ru').text).toContain('2 минуты');
  for (const gymGoal of ['steady', 'squat'] as const) {
    const gym = programmeFor({ ...profiles[5].person, gymGoal, raises: 25 });
    const c = programmeCopy(gym, 'ru', start);
    expect(c.proof[0].url).toContain(gymGoal === 'steady' ? 'PMC13090714' : 'PMC4415844');
    expect(c.proof[1].url).toContain('PMC10784881');
    expect(c.sessions[1].week4).toStartWith('Подъёмы');
    expect(c.why.join()).toContain('с гантелью');
    expect(JSON.stringify(c)).not.toMatch(/рюкзак|выпады/);
  }
});

test('doctor clearance starts seated and pain ratings cannot clear numb feet or diabetes', () => {
  const results = [1, 2].map(n => ({ completedAt: atDay(start, n), inSessionPain: null, feedback: 'ok' }));
  for (const flag of ['numb', 'diabetes', 'calf', 'pop', 'fall'] as const) {
    const p: Person = { ...profiles[2].person, safety: [flag], doctorChecked: true, kit: ['ball'] };
    const permanent = flag === 'numb' || flag === 'diabetes';
    const plan = programmeFor(p);
    expect(recovery(p, [], []).seated).toBe(true);
    expect(recovery(p, [], results.slice(0, 1)).seated).toBe(true);
    expect(recovery(p, [], results).seated).toBe(permanent);
    const low = recovery(p, [{ score: 0, at: start }], results);
    expect(low.seated).toBe(permanent);
    const after = forMovement(p, low, 3);
    expect(session(after, 'strength')[0]).toBe(permanent ? 'heel_raise_seated' : 'heel_raise_double');
    expect(plan.tiles).not.toContain('balance');
    for (const step of [...plan.free.steps, ...plan.tiles.flatMap(id => programmeSteps(p, id, start))]) {
      expect(exerciseById(step.exerciseId).position).toBe('seated');
    }
    if (!permanent) continue;
    for (const felt of ['worse', 'same'] as const) {
      const heel = { ...profiles[6].person, safety: p.safety, doctorChecked: true, felt };
      const care = programmeFor(heel);
      expect(care.free.steps.map(s => s.exerciseId)).not.toContain('foot_roll');
      expect(JSON.stringify(programmeCopy(care, 'ru', start))).not.toMatch(/прокат|стоя на двух ногах/i);
      for (const id of [...care.tiles, 'after_shift'] as const) expect(session(heel, id)).not.toContain('foot_roll');
    }
  }
});

test('a painful try protects work in shoes and delays strength until day three on two legs', () => {
  const worker = { ...profiles[7].person, felt: 'worse' as const };
  expect(session(worker, 'at_work')).toEqual(['heel_raise_seated']);
  expect(programmeFor(worker).free.steps).toEqual(programmeSteps(worker, 'at_work', start));
  expect(programmeFor(worker).free.steps[0].seconds).toBe(120);
  const p = { ...runner, felt: 'worse' as const, raises: null };
  const plan = programmeFor(p);
  expect(appointments(plan, start, start)).toEqual([]);
  const state = recovery(p, [], []);
  const dayThree = forMovement(p, state, 2);
  expect(session(dayThree, 'strength')[0]).toBe('heel_raise_double');
  expect(programmeCopy(plan, 'ru', start).sessions[1].week1).toContain('На двух ногах');
  expect(programmeCopy(plan, 'ru', start).lines.join()).not.toContain('0 подъёмов');
  expect(loadInFourWeeks(p, 1, 'ru')).toBe('3×8 на одной ноге');
});

test('Home and the grid illustrate the first movement of personal relief, including the seated retry', () => {
  const pain: Person = { ...profiles[6].person, kit: [], firstPain: null };
  for (const [zone, first] of [
    ['toes', 'big_toe_lift'], ['achilles', 'heel_raise_seated'], ['heel', 'fascia_stretch'], ['arch', 'fascia_stretch'],
  ] as const) {
    const p: Person = { ...pain, where: [zone] };
    const plan = programmeFor(p);
    expect(plan.free.steps[0].exerciseId).toBe(first);
    expect(programmeArt(plan, plan.free, start)).toEqual(plan.free.id === 'aching'
      ? { movement: first } : { scene: 'first_steps' });
    const steps = programmeSteps(p, 'aching', start);
    expect(programmeArt(plan, { id: 'aching', steps }, start)).toEqual({ movement: steps[0].exerciseId });
    expect(programmeArt(plan, 'seated', start)).toEqual({ movement: 'sole_massage' });
  }
  const worse: Person = { ...pain, felt: 'worse' };
  const plan = programmeFor(worse);
  for (const age of [0, 1, 2]) {
    const now = atDay(start, age);
    const adapted = forMovement(worse, recovery(worse, [], []), age);
    const steps = programmeSteps(adapted, 'aching', now);
    expect(programmeArt(plan, { id: 'aching', steps }, now).movement).toBe(age < 2 ? 'sole_massage' : 'fascia_stretch');
    expect(programmeArt(plan, { id: 'first_steps', steps: programmeSteps(adapted, 'first_steps', now) }, now))
      .toEqual({ scene: 'first_steps' });
  }
  const numb = programmeFor({ ...pain, doctorChecked: true, safety: ['numb'], kit: ['ball'] });
  expect(programmeArt(numb, 'seated', start)).toEqual({ movement: 'sole_massage' });
  const gym = programmeFor({ ...profiles[5].person, where: ['achilles'], felt: 'worse' });
  for (const programme of [numb, plan, gym]) {
    for (const id of programme.tiles) {
      if (id === 'aching') continue;
      const steps = programmeSteps(programme.person, id, start);
      expect(programmeArt(programme, { id, steps }, start)).toEqual({ scene: id });
    }
  }
  expect(programmeArt(programmeFor(profiles[7].person), 'seated', start)).toEqual({ movement: 'heel_raise_seated' });
  const run = programmeFor(runner);
  expect(programmeArt(run, run.free, start)).toEqual({ scene: 'pre_run' });
  expect(programmeArt(programmeFor({ ...runner, kit: ['ball'] }), 'seated', start)).toEqual({ movement: 'foot_roll' });
});

test('Achilles avoids loaded ankle rocks, and sore toes avoid pulling back and towel raises', () => {
  const job: Person = { ...profiles[7].person, where: ['achilles', 'arch'] };
  expect(session(job, 'at_work')).toEqual(['heel_raise_double', 'heel_raise_hold', 'heel_raise_seated']);
  for (const steps of [programmeFor(job).free.steps, ...programmeFor(job).tiles.map(id => programmeSteps(job, id, start, 2))]) {
    for (const s of steps) expect(s.exerciseId).not.toMatch(/ankle_rocks|fascia_stretch|heel_raise_towel|heel_raise_step/);
  }
  for (const zone of ['toes', 'ball'] as const) {
    const p: Person = { ...profiles[6].person, where: [zone, 'arch'] };
    for (const id of ['flare', 'aching', 'after_shift', 'post_run', 'strength_start', 'pre_run_calm'] as const) {
      expect(session(p, id, 2)).not.toContain('fascia_stretch');
      expect(session(p, id, 2)).not.toContain('heel_raise_towel');
    }
    expect(session(p, 'first_steps')).toEqual(['fascia_stretch']);
    expect(programmeSteps(p, 'strength_start', start, 2)[0].dose).toMatchObject({ sets: 3, reps: 8 });
    expect(programmeCopy(programmeFor(p), 'ru', start).sessions.at(-1)?.week4).toContain('3×8');
  }
  expect(programmeSteps(job, 'strength_start', start, 2)[0].dose).toMatchObject({ sets: 2, reps: 8 });
});

test('five minutes with a band gives one set per side; standing relief is not labelled seated', () => {
  const p: Person = { ...profiles[8].person, flatNow: 'roll', minutes: 5, kit: ['band'] };
  const steps = programmeSteps(p, 'foot_balance', start);
  expect(steps.at(-1)?.dose).toMatchObject({ sets: 1, reps: 15, perSide: true });
  expect(steps.reduce((n, step) => n + step.seconds, 0)).toBeLessThan(345);
  const aching = programmeFor({ ...profiles[6].person, where: ['achilles'], wakeAt: 'varies' });
  expect(programmeCopy(aching, 'ru', start).sessions[0].moment).not.toContain('сидя');
});

test('short sessions mention only their own work and use complete phrases', () => {
  const p = programmeFor({ ...profiles[7].person, minutes: 2, shiftAt: { days: [1, 2, 5, 6], minutes: 120 } });
  const c = programmeCopy(p, 'ru', start);
  expect(c.why.join()).not.toMatch(/постели|после смены/);
  expect(c.lines[0]).toContain('Пн, Вт, Пт, Сб в 2:00');
  const morning = programmeCopy(programmeFor({ ...profiles[6].person, firstPain: 8 }), 'ru', start);
  expect(morning.sub).toContain('2 минуты в постели');
  expect(morning.sessions.at(-1)?.week1).toBe('Сидя: обе пятки и короткая стопа');
  expect(morning.sessions.at(-1)?.week4).toContain('Стоя на двух ногах');
  const daily = programmeFor({ ...runner, sportAt: { days, minutes: 1080 } });
  expect(programmeCopy(daily, 'ru', start).lines[0]).toContain('каждый день в 18:00');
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
  const used = { ...waiting, free: 'used' as const, finishedAt: start };
  const sent = (person: Person) => programmeReminders(programmeFor(person), used)
    .map(({ dateKey, at, title }) => [dateKey, at, title]);
  const runTip = 'Перед пробежкой: 8 качаний у стены';
  const neutral = 'Две минуты для стоп';
  expect(sent({ ...runner, sportAt: { days: [1, 4, 6], minutes: 480 } })).toEqual([
    ['2026-12-31', 465, runTip], ['2027-01-01', 465, neutral], ['2027-01-04', 465, neutral],
  ]);
  expect(sent({ ...profiles[3].person, sportAt: { days: [1], minutes: 1140 } })).toEqual([
    ['2026-12-31', 1110, neutral], ['2027-01-04', 1110, 'Перед игрой: 8 качаний у стены'],
  ]);
  expect(sent({ ...runner, sportAt: { days, minutes: 420 } })).toEqual([
    ['2026-12-29', 405, runTip], ['2026-12-31', 405, neutral], ['2027-01-04', 405, neutral],
  ]);
  expect(sent(profiles[6].person)[0]).toEqual(['2026-12-29', 420, 'До первого шага: 10 секунд']);
});

test('an untimed free session uses the next non-strength appointment and neutral wording', () => {
  const waiting = { ...schedule, entitled: () => false, free: 'ready' as const };
  const run = programmeFor({ ...profiles[1].person, where: ['achilles'], felt: 'worse', wakeAt: null, long: 'year' });
  const shift = programmeFor({ ...profiles[7].person, shiftAt: 'varies' });
  expect(run.free.id).toBe('aching');
  expect(shift.free.id).toBe('at_work');
  for (const [p, expected] of [[run, [['2026-12-29', 405], ['2026-12-31', 405]]],
    [shift, [['2026-12-28', 420], ['2026-12-29', 420]]]] as const) {
    const pushes = programmeReminders(p, waiting);
    expect(pushes.map(push => [push.dateKey, push.at] as const)).toEqual([...expected]);
    for (const push of pushes) {
      expect(push.moment).toBe('p_free');
      expect(push.body).toBe('Две минуты, и первое сделано.');
    }
  }
  expect(programmeReminders(programmeFor({ ...run.person, sportAt: 'varies' }), waiting)).toEqual([]);
});
