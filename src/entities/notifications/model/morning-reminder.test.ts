import { expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { firstStepAllowed, firstStepMessage } from './first-step';
import { EMPTY_DELIVERY, recordSent } from './limits';

const day = '2026-12-16';
const at = (h: number, m = 0) => new Date(2026, 11, 16, h, m).getTime();

test('each morning reminder asks for a check-in, without a number, price or personal reading', () => {
  for (const language of LANGUAGES) {
    const { title, body } = firstStepMessage(language);
    expect(title).toBe(translatorFor(language)('notifications.trialScoreTitle'));
    expect(title.endsWith('?')).toBe(true);
    expect(`${title} ${body}`).not.toMatch(/[\d$€%{}]|https?:/u);
  }
  expect(firstStepMessage('ru').title).toContain('первые шаги');
  expect(firstStepMessage('en').title).toContain('first steps');
});

test('tomorrow’s one-shot respects the same quiet hours, backoff and silence as plan reminders', () => {
  const allowed = (state: typeof EMPTY_DELIVERY) => firstStepAllowed(state, day, at(7));
  expect(allowed(EMPTY_DELIVERY)).toBe(true);
  expect(firstStepAllowed(EMPTY_DELIVERY, day, at(21, 29))).toBe(true);
  expect(firstStepAllowed(EMPTY_DELIVERY, day, at(21, 30))).toBe(false);
  expect(allowed(recordSent(EMPTY_DELIVERY, 'session', day))).toBe(false);
  const recent = { ...EMPTY_DELIVERY, sentOn: ['2026-12-14', '2026-12-15'] };
  expect(allowed(recent)).toBe(true);
  expect(allowed({ ...recent, unopenedStreak: 3 })).toBe(false);
  expect(allowed({ ...EMPTY_DELIVERY, unopenedStreak: 7, pausedOn: '2026-12-01' })).toBe(false);
});
