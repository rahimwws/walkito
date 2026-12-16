import { describe, expect, test } from 'bun:test';

import type { Translate } from '@/shared/lib/i18n';

import type { RailStopV3 } from '../../model/rail-v3';
import { paymentTimeline } from './payment-preview';

const t = ((key: string, params?: { date: string }) => params?.date ?? key) as Translate;
const at = (day: number) => new Date(2026, 11, day, 9).getTime();
const trial: RailStopV3[] = [
  { icon: 'unlock', at: at(27), text: 'offer.timeline.todayFree' },
  { icon: 'reminder', at: at(31), text: 'offer.timeline.reminder' },
  { icon: 'card', at: at(34), text: 'offer.timeline.charge' },
];
const active = { enabled: true, allowed: true };

describe('the subscription payment preview', () => {
  test('uses the supplied reminder date, not an offset guessed from the charge', () => {
    const { steps, reminderDay } = paymentTimeline(trial, active, 'en', t);
    expect(steps.map((step) => step.icon)).toEqual(['unlock', 'reminder', 'card']);
    expect(steps[0].when).toContain('27');
    expect(reminderDay).toContain('31');
    expect(reminderDay).toBe(steps[1].when);
    expect(steps[1].text).toBe('paymentCare.reminderPlan');
    expect(steps[2].when).toContain('2027');
  });

  test('permission and the preference are both necessary to show an active alert', () => {
    for (const enabled of [true, false]) {
      for (const allowed of [true, false]) {
        const { steps, reminderDay } = paymentTimeline(trial, { enabled, allowed }, 'de', t);
        expect(reminderDay).not.toBeNull();
        expect(steps.some((step) => step.icon === 'reminder')).toBe(enabled && allowed);
        expect(steps.at(-1)?.text).toBe(trial[2].text);
      }
    }
  });

  test('a reminder outside the trial cannot be offered', () => {
    for (const time of [Number.NaN, at(26), at(27), at(34), at(35)]) {
      const rail = [trial[0], { ...trial[1], at: time }, trial[2]];
      const { steps, reminderDay } = paymentTimeline(rail, active, 'en', t);
      expect(reminderDay).toBeNull();
      expect(steps.map((step) => step.icon)).toEqual(['unlock', 'card']);
    }
  });

  test('a paid renewal, one-time charge or missing price never invents an alert', () => {
    const paid: RailStopV3[] = [
      { icon: 'card', at: at(27), text: 'offer.timeline.todayIntroYear' },
      { icon: 'renew', at: at(392), text: 'offer.timeline.renewYear' },
    ];
    const once: RailStopV3[] = [{ icon: 'forever', at: at(27), text: 'offer3.rail.once' }];
    for (const rail of [paid, once, []]) {
      const { steps, reminderDay } = paymentTimeline(rail, active, 'en', t);
      expect(reminderDay).toBeNull();
      expect(steps.map((step) => step.text)).toEqual(rail.map((step) => step.text));
    }
  });
});
