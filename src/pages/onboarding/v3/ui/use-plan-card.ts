import { useMemo } from 'react';

import { wakeLabel } from '@/entities/notifications';
import { v3Stamp } from '@/shared/config';
import { useLanguage, useT } from '@/shared/lib/i18n';
import type { V3PlanCardProps } from '@/shared/ui/v3/plan-card';

import { planCardView, V3_CARD_STAMPS, type V3CardStage } from '../model/plan-card';
import type { V3Answers } from '../model/steps';

/** The stamp comes down once the screen's own entrance has played (spec C05, C25). */
const LANDING_DELAY_MS: Readonly<Record<V3CardStage, number>> = { start: v3Stamp.landAfter, chapters: v3Stamp.landAfter, building: 0, reveal: v3Stamp.landAfter };

export type UseV3PlanCardOptions = {
  /** Whether the newest stamp comes down on this screen. By default it does, except while `building`. */
  landing?: boolean;
  /** How long into the screen it comes down, in ms. */
  landingDelay?: number;
  /** `building`: how many rows are ticked so far; the rest wait as rings. Every row is ticked on `reveal`; none carry a mark on `start`. */
  ticked?: number;
};

/**
 * The props of `V3PlanCard` for a screen: what is on her card at `stage`,
 * from her answers, in her language.
 *
 *   <V3PlanCard {...useV3PlanCard(answers, 'start')} />
 *
 * `start` on `starting-point` (two rows, stamp 1 landing), `chapters` on
 * `reward` (the header alone, stamp 3 of 4 landing), `building` and
 * `reveal` on the plan's own screens. Wrap the card in the screen's own
 * entrance; the card plays only the stamp.
 */
export function useV3PlanCard(answers: V3Answers, stage: V3CardStage, options: UseV3PlanCardOptions = {}): V3PlanCardProps {
  const t = useT();
  const language = useLanguage();
  const { landing = stage !== 'building', landingDelay = LANDING_DELAY_MS[stage], ticked = stage === 'reveal' ? Infinity : 0 } = options;
  const view = useMemo(
    () => planCardView(answers, stage, { t, time: (minutes) => wakeLabel(minutes, language) }),
    [answers, stage, t, language],
  );
  return {
    title: view.title,
    subtitle: view.subtitle,
    earned: view.earned,
    landing: landing ? V3_CARD_STAMPS[stage] : undefined,
    landingDelay,
    stampLabel: t('v3.stamp.a11y'),
    rows: view.rows.map((row, i) => ({
      label: row.label,
      value: row.value,
      mark: stage === 'start' || stage === 'chapters' ? undefined : i < ticked ? 'done' : 'waiting',
    })),
  };
}
