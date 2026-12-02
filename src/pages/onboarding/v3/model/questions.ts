import type { Translate } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';

/**
 * The choice questions of the v3 flow: what each asks and what can be
 * answered, by step key. `ui/stubs/choice-stub` draws any of them while a
 * screen is a placeholder; a finished screen draws its own and may still read
 * its options from here.
 *
 * The values are the classic flow's, and they are identifiers: the plan's
 * rules read them (`../../model/intake`, `journey`) and `role`, `runner`
 * and `source` go to analytics. Only the order and the words may change.
 */

/** One line of copy, resolved against the current language. A closure and not
 * a bare key, so each lookup keeps its own placeholders (see the classic
 * `Phrase`). */
export type V3Phrase = (t: Translate) => string;

export type V3Option = {
  /** Stable, and what the answer is recorded as. */
  value: string;
  label: V3Phrase;
  caption?: V3Phrase;
  emoji?: FluentName;
  /** Wears the "Recommended" pill. */
  recommended?: boolean;
  /** Offered on this platform only. */
  platform?: 'ios' | 'android';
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
    title: (t) => t('v3.role.ask'),
    options: [
      { value: 'walking', label: (t) => t('onboarding.role.walking'), emoji: 'shoe' },
      { value: 'feet', label: (t) => t('onboarding.role.feet'), emoji: 'briefcase' },
      { value: 'running', label: (t) => t('onboarding.role.running'), emoji: 'run' },
      { value: 'both', label: (t) => t('onboarding.role.both'), emoji: 'bolt' },
    ],
  },
  side: {
    title: (t) => t('v3.side.askFoot'),
    masked: true,
    options: [
      { value: 'left', label: (t) => t('onboarding.side.left') },
      { value: 'right', label: (t) => t('onboarding.side.right') },
      { value: 'both', label: (t) => t('onboarding.side.both') },
    ],
  },
  duration: {
    title: (t) => t('v3.duration.ask'),
    subtitle: (t) => t('v3.duration.hint'),
    masked: true,
    options: [
      { value: 'weeks', label: (t) => t('onboarding.duration.weeks'), emoji: 'stopwatch' },
      { value: 'months', label: (t) => t('onboarding.duration.months'), emoji: 'calendar' },
      { value: 'year', label: (t) => t('onboarding.duration.year'), emoji: 'fallenLeaf' },
      { value: 'longer', label: (t) => t('onboarding.duration.longer'), emoji: 'hourglass' },
    ],
  },
  safety: {
    title: (t) => t('v3.safety.ask'),
    multi: true,
    exclusive: 'none',
    masked: true,
    options: [
      { value: 'calf', label: (t) => t('onboarding.safety.calf'), emoji: 'leg' },
      { value: 'pop', label: (t) => t('onboarding.safety.pop'), emoji: 'foot' },
      { value: 'diabetes', label: (t) => t('onboarding.safety.diabetes'), emoji: 'bandage' },
      { value: 'fall', label: (t) => t('onboarding.safety.fall'), emoji: 'crutch' },
      { value: 'numb', label: (t) => t('onboarding.safety.numb'), emoji: 'feather' },
      { value: 'none', label: (t) => t('v3.safety.ctaNone'), emoji: 'leafInWind' },
    ],
  },
  tried: {
    title: (t) => t('v3.tried.ask'),
    multi: true,
    exclusive: 'none',
    masked: true,
    options: [
      { value: 'insoles', label: (t) => t('onboarding.tried.insoles') },
      { value: 'stretching', label: (t) => t('onboarding.tried.stretching') },
      { value: 'shoes', label: (t) => t('onboarding.tried.shoes') },
      { value: 'rest', label: (t) => t('onboarding.tried.rest') },
      { value: 'physio', label: (t) => t('onboarding.tried.physio') },
      { value: 'none', label: (t) => t('onboarding.tried.none') },
    ],
  },
  goals: {
    title: (t) => t('v3.goals.ask'),
    multi: true,
    max: 6,
    options: [
      { value: 'mornings', label: (t) => t('story.goals.mornings') },
      { value: 'walk', label: (t) => t('story.goals.walk') },
      { value: 'shift', label: (t) => t('story.goals.shift') },
      { value: 'runs', label: (t) => t('story.goals.runs') },
      { value: 'shoes', label: (t) => t('story.goals.shoes') },
      { value: 'evenings', label: (t) => t('story.goals.evenings') },
    ],
  },
  day: {
    title: (t) => t('story.day.title'),
    options: [
      { value: 'sit8', label: (t) => t('story.day.sit8'), caption: (t) => t('story.day.sit8Hint') },
      { value: 'sit4', label: (t) => t('story.day.sit4'), caption: (t) => t('story.day.sit4Hint') },
      { value: 'feet', label: (t) => t('story.day.feet') },
    ],
  },
  runner: {
    title: (t) => t('v3.runner.ask'),
    options: [
      { value: 'new', label: (t) => t('onboarding.runner.new') },
      { value: 'casual', label: (t) => t('onboarding.runner.casual') },
      { value: 'regular', label: (t) => t('onboarding.runner.regular') },
      { value: 'racing', label: (t) => t('onboarding.runner.racing') },
      { value: 'serious', label: (t) => t('onboarding.runner.serious') },
    ],
  },
  toe: {
    title: (t) => t('v3.toe.ask'),
    subtitle: (t) => t('v3.toe.hint'),
    masked: true,
    options: [
      { value: 'yes', label: (t) => t('onboarding.toe.yes') },
      { value: 'little', label: (t) => t('onboarding.toe.little') },
      { value: 'no', label: (t) => t('onboarding.toe.no') },
    ],
  },
  bunion: {
    title: (t) => t('onboarding.bunion.title'),
    subtitle: (t) => t('onboarding.bunion.blurb'),
    masked: true,
    options: [
      { value: 'no', label: (t) => t('onboarding.bunion.no') },
      { value: 'little', label: (t) => t('onboarding.bunion.little') },
      { value: 'yes', label: (t) => t('onboarding.bunion.yes') },
      { value: 'unsure', label: (t) => t('onboarding.bunion.unsure') },
    ],
  },
  planDays: {
    title: (t) => t('v3.rhythm.ask'),
    options: [
      { value: 'days3', label: (t) => t('onboarding.days.days3') },
      { value: 'days5', label: (t) => t('onboarding.days.days5'), recommended: true },
      { value: 'days7', label: (t) => t('onboarding.days.days7') },
    ],
  },
  planMinutes: {
    title: (t) => t('v3.rhythm.ask'),
    options: [
      { value: 'min3', label: (t) => t('onboarding.minutes.min3') },
      { value: 'min5', label: (t) => t('onboarding.minutes.min5'), recommended: true },
      { value: 'min10', label: (t) => t('onboarding.minutes.min10') },
    ],
  },
  equipment: {
    title: (t) => t('onboarding.equipment.title'),
    multi: true,
    exclusive: 'none',
    options: [
      { value: 'towel', label: (t) => t('onboarding.equipment.towel'), emoji: 'lotus' },
      { value: 'step', label: (t) => t('onboarding.equipment.step'), emoji: 'house' },
      { value: 'band', label: (t) => t('onboarding.equipment.band'), emoji: 'stretch' },
      { value: 'ball', label: (t) => t('onboarding.equipment.ball'), emoji: 'softball' },
      { value: 'pillow', label: (t) => t('onboarding.equipment.pillow'), emoji: 'bed' },
      { value: 'none', label: (t) => t('v3.equipment.ctaNone'), emoji: 'sparkles' },
    ],
  },
  source: {
    title: (t) => t('v3.source.ask'),
    options: [
      { value: 'tiktok', label: (t) => t('onboarding.source.tiktok') },
      { value: 'instagram', label: (t) => t('onboarding.source.instagram') },
      { value: 'facebook', label: (t) => t('onboarding.source.facebook') },
      { value: 'youtube', label: (t) => t('onboarding.source.youtube') },
      { value: 'friend', label: (t) => t('onboarding.source.friend') },
      { value: 'app_store', label: (t) => t('onboarding.source.appStore'), platform: 'ios' },
      { value: 'play_store', label: (t) => t('onboarding.source.playStore'), platform: 'android' },
      { value: 'google', label: (t) => t('onboarding.source.google') },
      { value: 'other', label: (t) => t('onboarding.source.other') },
    ],
  },
};
