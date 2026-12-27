import { expect, test } from 'bun:test';

import { LANGUAGES, translatorFor } from '@/shared/lib/i18n';

import { formatProtocolDuration } from './format-duration';
import { protocolById, protocolForSide, protocolSeconds } from './protocols';

test('the morning routine and its single move show the same exact time in every language', () => {
  const morning = protocolById('morning');
  for (const language of LANGUAGES) {
    const t = translatorFor(language);
    const duration = formatProtocolDuration(t, protocolSeconds(morning));
    expect(duration).toMatch(/^4\D+40\D+$/);
    expect(formatProtocolDuration(t, protocolSeconds(protocolForSide(morning, 'left')))).toMatch(/^2\D+20\D+$/);
    expect(formatProtocolDuration(t, morning.steps[0].seconds)).toBe(duration);
    expect(t('quick.stepSwitch', { duration })).toContain(duration);
    expect(t('quick.startDuration', { duration })).toContain(duration);
  }
});

test('exact minutes and sub-minute steps use the local unit and plural', () => {
  const t = translatorFor('ru');
  expect(formatProtocolDuration(t, 41)).toBe('41 секунда');
  expect(formatProtocolDuration(t, 60)).toBe('1 минута');
  expect(formatProtocolDuration(t, 120)).toBe('2 минуты');
  expect(formatProtocolDuration(t, 200)).toBe('3 мин 20 с');
});
