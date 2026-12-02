import type { Translate } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';

/**
 * The choice questions of the v3 flow: what each asks and what can be
 * answered, by step key. `ui/steps/choice-step` draws any of them.
 *
 * The values are the classic flow's, and they are identifiers: the plan's
 * rules read them (`../../model/intake`, `journey`) and `role`, `runner`
 * and `source` go to analytics. Only the order and the words may change.
 *
 * PROVISIONAL: the placeholders read the classic catalogue keys, so every
 * language has them today. The spec's own copy goes to `catalogue/<lang>/v3.ts`.
 */

/** One line of copy, resolved against the current language. A closure and not
 * a bare key, so each lookup keeps its own placeholders (see the classic
 * `Phrase`). */
export type V3Phrase = (t: Translate) => string;

/** The name's place in a classic question, kept for `withName` to take out
 * or fill: v3 asks the name last, so it is usually taken out. */
const NAME = { name: '{name}' } as const;

export type V3Option = {
  /** Stable, and what the answer is recorded as. */
  value: string;
  label: V3Phrase;
  caption?: V3Phrase;
  emoji?: FluentName;
  /** Wears the "Recommended" pill. */
  recommended?: boolean;
};

export type V3Question = {
  title: V3Phrase;
  subtitle?: V3Phrase;
  options: readonly V3Option[];
  /** Any number may be chosen. */
  multi?: boolean;
  /** At most this many (multi). */
  max?: number;
  /** A value that stands alone ("None of these"). */
  exclusive?: string;
  /** About her body: kept out of session recordings. */
  masked?: boolean;
};

export const V3_QUESTIONS: Readonly<Record<string, V3Question>> = {
  role: {
    title: (t) => t('onboarding.role.title', NAME),
    subtitle: (t) => t('onboarding.role.blurb'),
    options: [
      { value: 'walking', label: (t) => t('onboarding.role.walking'), emoji: 'shoe' },
      { value: 'feet', label: (t) => t('onboarding.role.feet'), emoji: 'briefcase' },
      { value: 'running', label: (t) => t('onboarding.role.running'), emoji: 'run' },
      { value: 'both', label: (t) => t('onboarding.role.both'), emoji: 'bolt' },
    ],
  },
  side: {
    title: (t) => t('onboarding.side.title', NAME),
    subtitle: (t) => t('onboarding.side.blurb'),
    masked: true,
    options: [
      { value: 'left', label: (t) => t('onboarding.side.left') },
      { value: 'right', label: (t) => t('onboarding.side.right') },
      { value: 'both', label: (t) => t('onboarding.side.both') },
    ],
  },
  duration: {
    title: (t) => t('onboarding.duration.title'),
    subtitle: (t) => t('onboarding.duration.blurb'),
    masked: true,
    options: [
      { value: 'weeks', label: (t) => t('onboarding.duration.weeks'), emoji: 'stopwatch' },
      { value: 'months', label: (t) => t('onboarding.duration.months'), emoji: 'calendar' },
      { value: 'year', label: (t) => t('onboarding.duration.year'), emoji: 'fallenLeaf' },
      { value: 'longer', label: (t) => t('onboarding.duration.longer'), emoji: 'hourglass' },
    ],
  },
  safety: {
    title: (t) => t('onboarding.safety.title'),
    subtitle: (t) => t('onboarding.safety.blurb'),
    multi: true,
    exclusive: 'none',
    masked: true,
    // Calm pictures of the thing named, never of harm.
    options: [
      { value: 'calf', label: (t) => t('onboarding.safety.calf'), emoji: 'leg' },
      { value: 'pop', label: (t) => t('onboarding.safety.pop'), emoji: 'foot' },
      { value: 'diabetes', label: (t) => t('onboarding.safety.diabetes'), emoji: 'bandage' },
      { value: 'fall', label: (t) => t('onboarding.safety.fall'), emoji: 'crutch' },
      { value: 'numb', label: (t) => t('onboarding.safety.numb'), emoji: 'feather' },
      { value: 'none', label: (t) => t('onboarding.safety.none'), emoji: 'leafInWind' },
    ],
  },
  planDays: {
    title: (t) => t('onboarding.days.title'),
    options: [
      { value: 'days3', label: (t) => t('onboarding.days.days3') },
      { value: 'days5', label: (t) => t('onboarding.days.days5'), recommended: true },
      { value: 'days7', label: (t) => t('onboarding.days.days7') },
    ],
  },
  planMinutes: {
    title: (t) => t('onboarding.minutes.title'),
    subtitle: (t) => t('onboarding.minutes.blurb'),
    options: [
      { value: 'min3', label: (t) => t('onboarding.minutes.min3') },
      { value: 'min5', label: (t) => t('onboarding.minutes.min5'), recommended: true },
      { value: 'min10', label: (t) => t('onboarding.minutes.min10') },
    ],
  },
  equipment: {
    title: (t) => t('onboarding.equipment.title'),
    subtitle: (t) => t('onboarding.equipment.blurb'),
    multi: true,
    exclusive: 'none',
    options: [
      { value: 'towel', label: (t) => t('onboarding.equipment.towel'), emoji: 'lotus' },
      { value: 'step', label: (t) => t('onboarding.equipment.step'), emoji: 'house' },
      { value: 'band', label: (t) => t('onboarding.equipment.band'), emoji: 'stretch' },
      { value: 'ball', label: (t) => t('onboarding.equipment.ball'), emoji: 'softball' },
      { value: 'pillow', label: (t) => t('onboarding.equipment.pillow'), emoji: 'bed' },
      { value: 'none', label: (t) => t('onboarding.equipment.none'), emoji: 'sparkles' },
    ],
  },
};
