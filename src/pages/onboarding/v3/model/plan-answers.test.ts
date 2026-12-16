import { describe, expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { safetyFeedback, triedFeedback } from './plan-answers';
import { V3_QUESTIONS } from './questions';

describe('what changes after a safety answer', () => {
  test('the 6/10 threshold suppresses the usual start even with none selected', () => {
    for (const morningPain of ['0', '5', 'unknown', '']) {
      expect(safetyFeedback({ morningPain }, ['none']).skip).toBe(false);
    }
    for (const morningPain of ['6', '10']) {
      expect(safetyFeedback({ morningPain }, ['none'])).toMatchObject({ skip: true, high: true, protectFeet: false });
    }
  });

  test('every safety flag suppresses movement and keeps its established advice', () => {
    for (const value of ['calf', 'pop', 'diabetes']) {
      const feedback = safetyFeedback({ morningPain: '8' }, [value]);
      expect(feedback.skip).toBe(true);
      expect(feedback.outcome).toEqual({ kind: 'sheet', sheet: 'doctor' });
    }
    expect(safetyFeedback({}, ['fall'])).toMatchObject({ skip: true, outcome: { kind: 'sheet', sheet: 'seated' } });
    expect(safetyFeedback({}, ['numb'])).toMatchObject({
      skip: true, protectFeet: true, outcome: { kind: 'reply', line: 'v3.safety.replyNumb' },
    });
  });

  test('combining or revisiting answers never drops the doctor or foot protection routes', () => {
    expect(safetyFeedback({}, ['fall', 'diabetes'])).toMatchObject({
      protectFeet: true, outcome: { kind: 'sheet', sheet: 'doctor' },
    });
    expect(safetyFeedback({}, ['numb', 'fall'])).toMatchObject({
      protectFeet: true, outcome: { kind: 'sheet', sheet: 'seated' },
    });
    expect(safetyFeedback({ safety: ['pop'] }, [])).toMatchObject({ skip: false, protectFeet: false });
  });
});

test('research feedback follows the current selection, not an assumed prior treatment', () => {
  for (const { value } of V3_QUESTIONS.tried.options) {
    expect<string | null>(triedFeedback([value])).toBe(value === 'none' ? null : `planAnswers.${value}`);
  }
  expect(triedFeedback(['physio', 'stretching'])).toBe('planAnswers.stretching');
  expect(triedFeedback(['physio'])).toBe('planAnswers.physio');
  expect(triedFeedback([])).toBeNull();
  expect(triedFeedback(['unknown'])).toBeNull();
});

test('each language names the actual tabs and distinguishes the study from Walkito', () => {
  for (const language of LANGUAGES) {
    const t = translatorFor(language);
    expect(t('planAnswers.goals', { progress: t('tabs.progress') })).toContain(t('tabs.progress'));
    expect(t('planAnswers.onPlan', { plan: t('tabs.plan') })).toContain(t('tabs.plan'));
    expect(t('planAnswers.study')).toContain('48');
    expect(t('planAnswers.study')).toContain('3');
    expect(t('planAnswers.study')).toContain('Walkito');
    expect(t('planAnswers.source')).toContain('PubMed');
  }
});
