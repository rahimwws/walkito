import { expect, test } from 'bun:test';
import { programmeFor, sessionReminder } from '@/entities/programme';
import { translatorFor } from '@/shared/lib/i18n';
import { example } from './dev';
import { options } from './flow';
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
  expect(label(t, 'dose', 'two', { came: 'gym' })).toBe(t('start.dose.gym.two'));
  expect(label(t, 'dose', 'three', { came: 'run' })).toBe(t('start.dose.three'));
  for (const came of ['flat', 'other'] as const) {
    expect(options('minutes', { came })).toEqual(['m5', 'm10']);
    expect(options('minutes', { came, where: ['heel'] })).toEqual(['m2', 'm5', 'm10']);
    for (const minutes of [5, 10] as const) {
      const plan = programmeFor({ ...personOf(example('flat_no_pain')), came, minutes });
      expect(plan.sessions.map((s) => s.id)).toEqual(minutes === 5 ? ['foot_balance'] : ['foot_balance', 'strength']);
    }
  }
});
