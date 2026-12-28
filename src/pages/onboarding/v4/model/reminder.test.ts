import { expect, test } from 'bun:test';
import { loadInFourWeeks, programmeFor, sessionReminder } from '@/entities/programme';
import { translatorFor } from '@/shared/lib/i18n';
import { example, preview } from './dev';
import { options } from './flow';
import { minuteLabel } from './load';
import { personOf } from './person';
import { reminderExample } from './reminder';
import { label } from './words';

const monday = new Date(2026, 11, 28, 5).getTime();

test('preview matches the actual reminder for the selected moment, not an earlier strength or morning session', () => {
  for (const [name, id, day, hour, minute] of [
    ['runner', 'pre_run', 29, 6, 45],
    ['runner_sore', 'pre_run_calm', 29, 6, 45],
    ['football', 'pre_football', 30, 18, 30],
    ['gym', 'pre_gym', 28, 17, 40],
    ['on_feet', 'at_work', 28, 13, 0],
    ['home', 'after_shift', 28, 20, 0],
    ['woman40', 'first_steps', 28, 7, 0],
    ['flat_no_pain', 'foot_balance', 28, 20, 0],
  ] as const) {
    const programme = programmeFor(personOf(example(name)));
    const session = programme.sessions.find((s) => s.id === id)!;
    for (const lang of ['ru', 'en'] as const) {
      const { title, text } = sessionReminder(programme, session, lang);
      expect(reminderExample(programme, lang, monday)).toMatchObject({
        title,
        text,
        start: new Date(2026, 11, day, hour, minute).getTime(),
      });
    }
  }
});

test('a variable schedule makes no promise, while a run after midnight is announced the previous day', () => {
  const p = personOf(example('runner'));
  expect(reminderExample(programmeFor({ ...p, sportAt: 'varies' }), 'ru', monday)).toBeNull();
  const plan = programmeFor({ ...p, sportAt: { days: [2], minutes: 10 } });
  expect(reminderExample(plan, 'ru', monday)?.start).toBe(new Date(2026, 11, 28, 23, 55).getTime());
});

test('load choices reflect the equipment and programme, preserving the pain branch', () => {
  const t = translatorFor('ru');
  const gym = personOf(example('gym'));
  const runner = personOf(example('runner'));
  expect(loadInFourWeeks(gym, 2, 'ru')).toContain('гантел');
  expect(loadInFourWeeks(runner, 2, 'ru')).toContain('рюкзак');
  for (const raises of [8, 25]) {
    expect(loadInFourWeeks({ ...runner, raises }, 2, 'ru')).not.toBe(loadInFourWeeks(runner, 2, 'ru'));
  }
  expect(label(t, 'dose', 'three')).toBe(t('start.dose.three'));
  const shift = personOf(example('on_feet'));
  expect(minuteLabel({ ...shift, where: [] }, 'm5', t)).toBe('Два занятия · 2 минуты и 4 минуты');
  expect(minuteLabel(shift, 'm5', t)).toBe('5 минут · сила два раза в неделю');
  expect(minuteLabel({ ...personOf(example('runner_sore')), sportAt: 'varies' }, 'm10', t)).toBe('10 минут · сила три раза в неделю');
  for (const came of ['flat', 'other'] as const) {
    expect(options('minutes', { came })).toEqual(['m5', 'm10']);
    expect(options('minutes', { came, where: ['heel'] })).toEqual(['m2', 'm5', 'm10']);
    for (const minutes of [5, 10] as const) {
      const plan = programmeFor({ ...personOf(example('flat_no_pain')), came, minutes });
      expect(plan.sessions.map((s) => s.id)).toEqual(minutes === 5 ? ['foot_balance'] : ['foot_balance', 'strength']);
    }
  }
});

test('dev links reach the programme with exactly the answers selected on the revised paths', () => {
  const plan = (name: string) => personOf(preview(`walkito.dev://?person=${name}&onboardingStep=plan`)!);
  for (const name of ['runner_sore', 'woman40', 'on_feet']) expect(plan(name).minutes).toBe(10);
  expect(plan('sport_sore')).toMatchObject({ sport: 'tennis', where: ['heel'], minutes: 5 });
  expect(plan('both_m2')).toMatchObject({ side: 'both', minutes: 2 });
  expect(plan('home')).toMatchObject({ job: 'home', where: [], anyAt: { days: [1, 3, 5], minutes: 1200 } });
  expect(plan('heel_8')).toMatchObject({ firstPain: 8, where: ['heel'] });
});
