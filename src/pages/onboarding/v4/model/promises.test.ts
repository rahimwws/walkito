import { expect, test } from 'bun:test';
import { programmeCopy, programmeFor, programmeSteps, type Person } from '@/entities/programme';
import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';
import { copy } from './copy';
import { example } from './dev';
import { next, type Answers, type Frame, type Place } from './flow';
import { doseOptions, doseText, minuteLabel, minuteOptions } from './load';
import { personOf } from './person';
import { signInStatus, words } from './words';

const ru = translatorFor('ru');
const now = new Date(2026, 11, 28, 12).getTime();
const at = (...trail: Frame[]): Place => ({ trail, index: trail.length - 1 });

test('only a signed-in account replaces the first question’s sign-in link', () => {
  const t = translatorFor('en');
  const email = 'review@example.com';
  expect(signInStatus(t, 'signed-in', email)).toBe('Signed in · review@example.com');
  expect(signInStatus(ru, 'signed-in', '')).toBe('Вход выполнен');
  for (const outcome of [null, 'unavailable', 'cancelled', 'failed'] as const) {
    expect(signInStatus(t, outcome, email)).toBeNull();
  }
});

test('every value screen with a citation opens its source, including alternate studies', () => {
  for (const id of Object.keys(copy) as (keyof typeof copy)[]) {
    if (!id.startsWith('v_')) continue;
    for (const answer of ['no', 'once', 'often'] as const) {
      const place = at({ id: 'came', value: 'play' }, { id: 'sprain', value: answer },
        { id: 'tried', value: answer === 'no' ? ['none'] : ['insoles'] });
      const { small, source } = words(id, place, ru, '');
      if (small) expect(source).toMatch(/^https:\/\//);
      if (id === 'v_football' || id === 'v_basketball') {
        const study = answer !== 'no' ? 16476915 : id === 'v_football' ? 40843917 : 34972488;
        expect(source).toBe(`https://pubmed.ncbi.nlm.nih.gov/${study}/`);
      }
      if (id === 'v_heel') expect(source).toBe('https://pubmed.ncbi.nlm.nih.gov/25145882/');
    }
  }
});

test('Achilles takes priority over heel, arch and toe on every painful path', () => {
  for (const came of ['pain', 'feet', 'play', 'flat'] as const) {
    const a: Answers = { came, where: ['heel', 'achilles', 'ball'], safety: ['none'] };
    const value = next('safety', a);
    if (value === 'pay' || value === 'home_stop') throw Error(value);
    if (came === 'pain' || came === 'flat') expect(value).toBe('v_spot');
    expect(next(value, a)).toBe('try_seated');
    expect(next('try_felt', { ...a, try_seated: 'done', try_felt: 'same' })).toBe('name');
    const p = personOf(at({ id: 'came', value: came }, { id: 'where', value: a.where }, { id: 'first_pain', pain: 4 }));
    const plan = programmeFor({ ...p, minutes: 5, wakeAt: 420 });
    const copy = programmeCopy(plan, 'ru', now);
    expect([copy.sub, copy.words, ...copy.why].join()).not.toContain('в постели');
  }
});

test('seated workers never try a standing exercise, including after medical clearance', () => {
  const worker: Answers = { came: 'feet', job: 'shop', evening: 'calves' };
  expect(next('safety', { ...worker, safety: ['none'] })).toBe('try_shoes');
  expect(next('safety', { ...worker, safety: ['numb'] })).toBe('try_seated');
  for (const flag of ['diabetes', 'fall', 'pop', 'calf'] as const) {
    const a: Answers = { ...worker, safety: [flag] };
    expect(next('safety', a)).toBe('doctor');
    expect(next('doctor', { ...a, doctor: 'cleared' })).toBe('try_seated');
  }
  const p = at({ id: 'came', value: 'feet' }, { id: 'job', value: 'shop' }, { id: 'try_seated', value: 'hurt' });
  expect(words('v_softer', p, ru, '').text).toContain('в обуви');
});

test('heel promises follow the first strength week, not past stretching', () => {
  for (const long of ['weeks', 'months', 'year', 'more']) {
    for (const tried of [['none'], ['stretching']]) {
      const place = at({ id: 'came', value: 'pain' }, { id: 'where', value: ['heel'] },
        { id: 'long', value: long }, { id: 'tried', value: tried });
      const plan = programmeFor({ ...personOf(place), minutes: 5 });
      const week = plan.sessions.find((s) => s.role === 'strength')!.fromWeek;
      const { title, text } = words('v_heel', place, ru, '');
      expect(`${title} ${text}`.toLowerCase()).toContain(week === 2 ? 'со второй недели' : 'с первой недели');
      expect(programmeCopy(plan, 'ru').why.join()).not.toContain('на неделю раньше');
    }
  }
});

test('sore toes stay seated, and sport advice describes progression rather than a second pain rule', () => {
  for (const zone of ['toes', 'ball']) for (const value of ['yes', 'little', 'no']) {
    const place = at({ id: 'where', value: [zone] }, { id: 'try_toe', value });
    expect(words('v_toe', place, ru, '').text).toMatch(/сидя/i);
    expect(words('v_toe', place, ru, '').text).not.toMatch(/стоя/i);
  }
  const sport = words('v_sore_sport', example('runner_sore'), ru, '');
  expect(sport.text).toContain('4 из 10');
  expect(sport.text).not.toMatch(/45|недел/);
  expect(sport.small).toContain('NHS');
});

test('before the pain question, sport warm-ups are conditional and balance is a future addition', () => {
  const en = translatorFor('en');
  for (const id of ['v_football', 'v_basketball', 'v_tennis', 'v_gym_squat'] as const) {
    const place = at({ id: 'sprain', value: 'no' });
    expect(words(id, place, ru, '').text).toContain('Если ничего не болит,');
    expect(words(id, place, en, '').text).toContain('If nothing hurts,');
    if (id === 'v_football' || id === 'v_basketball') {
      const sprain = at({ id: 'sprain', value: 'once' });
      expect(words(id, sprain, ru, '').text).toContain('Добавим');
      expect(words(id, sprain, en, '').text).toContain('We’ll add');
    }
  }
  const flat = example('flat_no_pain');
  expect(words('v_flat', flat, ru, '').text).not.toMatch(/числ|цифр/);
  expect(words('v_flat', flat, en, '').text).not.toContain('numbers');
});

test('starting weight, race taper, duration and available days follow the plan', () => {
  const gym = at({ id: 'came', value: 'gym' }, { id: 'try_raises', value: 'many', raises: 21 });
  expect(words('v_start', gym, ru, '').text).toContain('гантел');
  const race = at({ id: 'came', value: 'run' }, { id: 'run_date', value: 'mid', race: '2027-01-24' },
    { id: 'try_raises', value: 'mid', raises: 10 });
  expect(words('v_start', race, ru, '', now).text).toContain('2 серии по 8');
  expect(words('v_start', race, ru, '', now - 86400000).text).toContain('3 серии по 8');
  expect(doseOptions({ ...personOf(gym), sportAt: { days: [1], minutes: 900 } })).toEqual(['one']);
  const people: Person[] = [personOf(race), personOf(example('football')), personOf(example('gym')),
    { ...personOf(example('gym')), gymGoal: 'squat' }, { ...personOf(example('runner')), felt: 'worse' }];
  for (const p of people) for (const lang of LANGUAGES) {
    const t = translatorFor(lang);
    const title = programmeCopy(programmeFor(p), lang, now).sessions.find((s) => s.id === 'strength')!.title;
    const count = Number(title.match(/\d+/)![0]);
    expect(doseText(p, t, now)).toContain(t('programme.duration', { count }));
  }
});

test('one available day and real foot duration appear in the answers, summary and balance row', () => {
  const slot = { days: [6], minutes: 600 } as const;
  const sore = { ...personOf(example('runner_sore')), sportAt: { days: [0, 1, 2, 3, 4, 5], minutes: 420 } } as const;
  expect(minuteOptions(sore)).toEqual(['m2', 'm5']);
  expect(minuteLabel(sore, 'm5', ru)).toBe('5 минут · сила раз в неделю');
  const p = { ...personOf(example('flat_no_pain')), anyAt: slot, toe: 'yes' } as const;
  expect(minuteLabel(p, 'm5', ru)).toBe('3 минуты в эти дни');
  expect(minuteLabel(p, 'm10', ru)).toBe('Ещё и 15 минут силы, раз в неделю');
  expect(minuteLabel(p, 'm10', ru, true)).toBe('3 минуты и сила: 15 минут, раз в неделю');
  const plan = programmeFor({ ...personOf(example('football')), sportAt: { ...slot, days: [1, 2, 3, 4, 5] }, strengthDays: 1 });
  const balance = plan.sessions.find((s) => s.id === 'balance')!;
  expect(balance.days).toHaveLength(1);
  expect(programmeSteps(plan.person, balance.id, now).length).toBeGreaterThan(0);
  expect(programmeCopy(plan, 'ru', now).sessions.find((s) => s.id === 'balance')?.moment).toMatch(/ · раз в неделю, дома$/);
});
