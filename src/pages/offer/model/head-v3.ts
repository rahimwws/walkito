import { leadGoal } from '@/entities/profile';
import type { Key, Translate } from '@/shared/lib/i18n';

import type { NextDay } from './next-day';

/** Where the paywall opened, as the v3 head tells it: `comeback` is the onboarding view for somebody arriving at the comeback price. */
export type HeadPlacementV3 = 'onboarding' | 'after_day1' | 'locked' | 'comeback' | 'week';

export type HeadV3 = {
  /** The line over the headline. Null on the comeback view. */
  eyebrow: string | null;
  /**
   * The headline as the catalogue wrote it, its one violet span in square
   * brackets. Null in the onboarding placement: there it follows the plan
   * that is chosen (`offer3.title.trial` or `offer3.title.plain`), which only
   * the view knows.
   */
  title: string | null;
  /** The line under the headline. Null where there is none. */
  sub: string | null;
  placement: HeadPlacementV3;
};

const SUBS = {
  mornings: 'offer3.sub.mornings',
  walk: 'offer3.sub.walk',
  shift: 'offer3.sub.shift',
  runs: 'offer3.sub.runs',
  shoes: 'offer3.sub.shoes',
  evenings: 'offer3.sub.evenings',
} as const satisfies Record<string, Key>;

/** What the plan is for, from her lead goal: a purpose, never a result. */
function subOf(goals: readonly string[], t: Translate): string {
  const goal = leadGoal(goals);
  return t(Object.prototype.hasOwnProperty.call(SUBS, goal) ? SUBS[goal as keyof typeof SUBS] : SUBS.walk);
}

/**
 * The words over the v3 plans, by placement (spec E3): the onboarding view's
 * "your plan is ready", Home's "Day 1, done" after the first session, the
 * locked tap's "Part of your full plan", and the comeback price. Her answers
 * enter only through what v3 asks: her name, her goals, and the next day's
 * date and time. `timeLabel` is the time of her reminder, already written for
 * her language.
 */
export function headV3(
  {
    placement,
    boosted,
    name,
    goals,
    next,
    timeLabel,
  }: {
    placement: 'onboarding' | 'after_day1' | 'locked' | 'week';
    boosted: boolean;
    name: string;
    goals: readonly string[];
    next: Pick<NextDay, 'day' | 'ahead'> | null;
    timeLabel: string | null;
  },
  t: Translate,
): HeadV3 {
  const named = name.length > 0;
  if (placement === 'after_day1') {
    const day = next?.day ?? 2;
    return {
      eyebrow: named ? t('offer3.afterDay1.eyebrowNamed', { name }) : t('offer3.afterDay1.eyebrow'),
      title: t('offer3.afterDay1.title'),
      sub:
        next?.ahead === 1 && timeLabel != null
          ? t('offer3.afterDay1.sub', { day, time: timeLabel.replace(/\s/g, '\u00a0') })
          : t('offer3.afterDay1.subLater', { day }),
      placement,
    };
  }
  if (placement === 'week') {
    return { eyebrow: t('offer3.week.eyebrow'), title: t('offer3.week.title'), sub: t('offer3.week.sub'), placement };
  }
  if (placement === 'locked') {
    return { eyebrow: t('offer3.locked.eyebrow'), title: t('offer3.locked.title'), sub: t('offer3.locked.sub'), placement };
  }
  if (boosted) {
    return { eyebrow: null, title: t('offer.plans.headlineComeback'), sub: subOf(goals, t), placement: 'comeback' };
  }
  return {
    eyebrow: named ? t('offer3.eyebrowNamed', { name }) : t('offer3.eyebrow'),
    title: null,
    sub: subOf(goals, t),
    placement,
  };
}
