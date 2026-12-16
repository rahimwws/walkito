import { describe, expect, test } from 'bun:test';

import type { RailStopV3 } from './rail-v3';
import { dawnSteps } from './timeline-dawn';

const NOW = new Date(2026, 11, 14, 9, 0).getTime();
const DAY = 86_400_000;
const format = (at: number) => `on ${new Date(at).getDate()}`;

const stop = (at: number, text: string, icon: RailStopV3['icon']): RailStopV3 => ({ at, text, icon });

describe('dawnSteps', () => {
  test('names today and dates the rest', () => {
    const steps = dawnSteps(
      [stop(NOW, 'Full access, nothing to pay', 'unlock'), stop(NOW + 5 * DAY, 'We remind you before you pay', 'reminder'), stop(NOW + 7 * DAY, 'First payment: $9.99', 'card')],
      NOW,
      'Today',
      format,
    );
    expect(steps.map((step) => step.when)).toEqual(['Today', 'on 19', 'on 21']);
    expect(steps[2]?.text).toBe('First payment: $9.99');
  });

  test('a single payment is a single step', () => {
    expect(dawnSteps([stop(NOW, 'One payment of $49. Nothing renews.', 'forever')], NOW, 'Today', format)).toHaveLength(1);
  });

  test('never more than three steps, and none for no stops', () => {
    const many = [0, 1, 2, 3].map((n) => stop(NOW + n * DAY, `s${n}`, 'card'));
    expect(dawnSteps(many, NOW, 'Today', format)).toHaveLength(3);
    expect(dawnSteps([], NOW, 'Today', format)).toEqual([]);
  });

  test('a late-evening reading still calls the same calendar day today', () => {
    const late = new Date(2026, 11, 14, 23, 50).getTime();
    expect(dawnSteps([stop(late, 'x', 'card')], NOW, 'Today', format)[0]?.when).toBe('Today');
  });
});
