import { expect, test } from 'bun:test';

import { LANGUAGES } from '@/shared/lib/i18n';

import { trialMessage } from './copy';

test('trial reminders count down to the first check but keep the onboarded comparison date', () => {
  for (const language of LANGUAGES) {
    for (const dayNumber of [5, 7]) {
      const today = dayNumber === 7;
      const message = trialMessage({
        reason: today ? 'checkToday' : 'check',
        dayNumber,
        facts: {
          dayNumber,
          dateKey: today ? '2026-12-21' : '2026-12-19',
          type: today ? 'test' : 'rest',
          minutes: today ? 4 : 0,
          moveName: null,
          newMove: null,
          checkInDays: 7 - dayNumber,
        },
      }, { minutes: 2, sessions: 1 }, '', language);
      if (!today) expect(message.title).toContain('2');
      const date = new Intl.DateTimeFormat(language, { day: 'numeric', month: 'long' }).format(new Date(2027, 0, 2));
      expect(message.body).toContain(date);
    }
  }
});
