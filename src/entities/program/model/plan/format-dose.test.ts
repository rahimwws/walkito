import { describe, expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { EXERCISES_BY_ID } from '../exercises';
import { PLAN_META } from './catalogue-meta';
import { doseFor } from './dose';
import { formatExerciseDose } from './format-dose';

describe('weekly plan doses', () => {
  const en = translatorFor('en');
  const ru = translatorFor('ru');

  test('the count of holds and their length survive fitting to a single set', () => {
    const dose = { sets: 1, reps: 6, holdSec: 10, perSide: true };
    expect(formatExerciseDose(en, 'fascia_stretch', dose)).toBe('6 holds of 10s · each foot');
    expect(formatExerciseDose(ru, 'fascia_stretch', dose)).toBe('6 удержаний по 10 с · на каждую стопу');
    expect(formatExerciseDose(ru, 'fascia_stretch', { ...dose, sets: 2 })).toBe('2 подхода × 6 удержаний по 10 с · на каждую стопу');
  });

  test('a timed balance uses one leg at a time, without adding rests or transitions to the duration', () => {
    const dose = doseFor('single_leg_hold');
    expect(formatExerciseDose(en, 'single_leg_hold', dose)).toBe('2 × 20s · each leg');
    expect(formatExerciseDose(ru, 'single_leg_hold', dose)).toBe('2 × 20 с · на каждой ноге');
    expect(formatExerciseDose(en, 'hip_abduction', doseFor('hip_abduction'))).toBe('2 sets × 10 reps · each side');
    expect(formatExerciseDose(en, 'foot_roll', { sets: 1, holdSec: 90, perSide: true })).toBe('90s · each foot');
  });

  test('plain reps and repeated holds retain their sets and bilateral moves do not add a side', () => {
    expect(formatExerciseDose(en, 'pogo_hops', doseFor('pogo_hops', 1))).toBe('2 sets × 10 reps');
    expect(formatExerciseDose(en, 'big_toe_lift', doseFor('big_toe_lift'))).toBe('2 sets × 10 holds of 2s');
  });

  test('no per-side exercise uses the block prescription’s combined dose in any language', () => {
    for (const language of LANGUAGES) {
      const t = translatorFor(language);
      for (const id of new Set([...Object.keys(EXERCISES_BY_ID), ...PLAN_META.map((move) => move.id)])) {
        const dose = doseFor(id);
        if (!dose.perSide) continue;
        const amount = formatExerciseDose(t, id, { ...dose, perSide: false });
        const label = formatExerciseDose(t, id, dose);
        expect(label).not.toBe(t('exercises.dose.bothFeet', { dose: amount }));
        expect([
          t('exercises.dose.eachFoot', { dose: amount }),
          t('exercises.dose.eachLeg', { dose: amount }),
          t('exercises.dose.eachSide', { dose: amount }),
        ]).toContain(label);
      }
    }
  });
});
